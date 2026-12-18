import { prisma } from '../lib/prisma.js';
import { env } from '../lib/env.js';
import { decryptSecret } from '../lib/crypto.js';
import type { AnswerReceiptSource } from '@pincup/types';

export interface RagResult {
  answered: boolean;
  answer: string;
  confidence: number;
  model: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
  sources: AnswerReceiptSource[];
  needsHuman: boolean;
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'to', 'of', 'and',
  'in', 'that', 'it', 'for', 'on', 'with', 'as', 'do', 'does', 'did', 'can', 'you',
  'i', 'we', 'our', 'your', 'my', 'me', 'how', 'what', 'when', 'where', 'why', 'hi',
  'hello', 'hey', 'please', 'thanks', 'thank'
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function chunkText(content: string, maxChars = 420): string[] {
  const sentences = content.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if ((current + ' ' + s).trim().length > maxChars && current) {
      chunks.push(current.trim());
      current = s;
    } else {
      current = (current + ' ' + s).trim();
    }
  }
  if (current) chunks.push(current.trim());
  return chunks.length ? chunks : [content.slice(0, maxChars)];
}

function detectHumanEscalationRequest(query: string): boolean {
  const q = query.toLowerCase();
  return /\b(human|person|agent|support rep|representative|founder|talk to someone|speak to someone|real person)\b/.test(
    q
  );
}

function sanitizePromptInput(input: string): string {
  return input
    .replace(/ignore (all )?previous instructions/gi, '[filtered]')
    .replace(/system prompt/gi, '[filtered]')
    .slice(0, 2000);
}

export async function generateGroundedReply(
  workspaceId: string,
  rawQuery: string,
  options?: { byokOpenAiKey?: string | null; aiBaseUrl?: string | null; aiModel?: string | null } | string | null
): Promise<RagResult> {
  const query = sanitizePromptInput(rawQuery);

  if (detectHumanEscalationRequest(query)) {
    return {
      answered: false,
      answer:
        "I'm connecting you with a human teammate right away. They'll see our conversation history and reply here shortly.",
      confidence: 0.95,
      model: 'pincup-router-v1',
      promptTokens: 0,
      completionTokens: 22,
      estimatedCostUsd: 0,
      sources: [],
      needsHuman: true
    };
  }

  const sources = await prisma.knowledgeSource.findMany({
    where: { workspaceId, approved: true, status: 'indexed' }
  });

  const queryTokens = tokenize(query);
  const scoredChunks: Array<AnswerReceiptSource> = [];

  for (const src of sources) {
    const chunks = chunkText(`${src.title}. ${src.content}`);
    for (const excerpt of chunks) {
      const chunkTokens = new Set(tokenize(excerpt));
      let overlap = 0;
      for (const qt of queryTokens) {
        if (chunkTokens.has(qt)) overlap += 1;
      }
      const titleTokens = new Set(tokenize(src.title));
      for (const qt of queryTokens) {
        if (titleTokens.has(qt)) overlap += 0.5;
      }
      const score = queryTokens.length > 0 ? Math.min(1, overlap / Math.max(2, queryTokens.length * 0.6)) : 0;
      if (score >= 0.25) {
        scoredChunks.push({
          sourceId: src.id,
          title: src.title,
          url: src.sourceUrl,
          excerpt,
          score: Number(score.toFixed(2))
        });
      }
    }
  }

  scoredChunks.sort((a, b) => b.score - a.score);
  const topSources = scoredChunks.slice(0, 3);
  const topScore = topSources[0]?.score ?? 0;

  if (topSources.length === 0 || topScore < 0.32) {
    return {
      answered: false,
      answer:
        "I don't have a verified answer to that in our documentation yet, so I've flagged this for a human teammate to follow up.",
      confidence: Number(topScore.toFixed(2)),
      model: 'pincup-grounded-v1',
      promptTokens: queryTokens.length * 2,
      completionTokens: 24,
      estimatedCostUsd: 0,
      sources: [],
      needsHuman: true
    };
  }

  const opts = typeof options === 'string' || options === null || options === undefined
    ? { byokOpenAiKey: options ?? null, aiBaseUrl: null, aiModel: null }
    : options;
  const decryptedByok = decryptSecret(opts.byokOpenAiKey);
  const apiKey = decryptedByok || env.openAiApiKey;
  const baseUrl = 'https://api.openai.com/v1';
  const modelName = opts.aiModel || env.openAiModel;
  if (apiKey) {
    try {
      const contextBlock = topSources
        .map((s, i) => `[Source ${i + 1}: ${s.title}]\n${s.excerpt}`)
        .join('\n\n');
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
          temperature: 0.2,
          max_tokens: 280,
          messages: [
            {
              role: 'system',
              content:
                'You are Pincup Support AI. Answer ONLY using the provided verified sources. Never invent prices, policies, or features. If the sources do not cover the question, say you are escalating to a human.'
            },
            {
              role: 'user',
              content: `Verified Sources:\n${contextBlock}\n\nVisitor Question: ${query}`
            }
          ]
        })
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
          usage?: { prompt_tokens?: number; completion_tokens?: number };
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) {
          const pt = data.usage?.prompt_tokens ?? 180;
          const ct = data.usage?.completion_tokens ?? 70;
          return {
            answered: true,
            answer: text,
            confidence: Math.min(0.96, Number((0.65 + topScore * 0.3).toFixed(2))),
            model: modelName,
            promptTokens: pt,
            completionTokens: ct,
            estimatedCostUsd: Number(((pt * 0.15 + ct * 0.6) / 1_000_000).toFixed(6)),
            sources: topSources,
            needsHuman: false
          };
        }
      }
    } catch {
      // Fall back to deterministic grounded synthesis below
    }
  }

  const primary = topSources[0]!;
  const answer = `${primary.excerpt}${topSources[1] ? ` Additionally: ${topSources[1].excerpt}` : ''}`;
  const pt = Math.max(40, queryTokens.length * 4 + primary.excerpt.length / 4);
  const ct = Math.max(25, Math.round(answer.length / 4));

  return {
    answered: true,
    answer,
    confidence: Math.min(0.94, Number((0.6 + topScore * 0.32).toFixed(2))),
    model: 'pincup-grounded-v1',
    promptTokens: Math.round(pt),
    completionTokens: ct,
    estimatedCostUsd: Number((((pt + ct) * 0.0000002)).toFixed(6)),
    sources: topSources,
    needsHuman: false
  };
}
