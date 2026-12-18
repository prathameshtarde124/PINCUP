'use client';

import React, { useEffect, useState } from 'react';
import { API_URL } from '@/lib/api';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import type { AnswerReceipt, Message } from '@pincup/types';
import { CheckCircle2, Send, ShieldCheck, Sparkles } from 'lucide-react';

const DEMO_WORKSPACE_ID = 'pincup-demo-ws';

export function InteractiveWidgetDemo() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [latestReceipt, setLatestReceipt] = useState<AnswerReceipt | null>(null);
  const [offlineFallback, setOfflineFallback] = useState(!API_URL);

  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/api/v1/public/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workspaceId: DEMO_WORKSPACE_ID, name: 'Homepage Visitor' })
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setVisitorToken(d.visitorToken);
        if (d.conversation) {
          setConversationId(d.conversation.id);
          setMessages(d.conversation.messages ?? []);
        }
      })
      .catch(() => setOfflineFallback(true));
  }, []);

  async function sendQuestion(text: string) {
    const q = text.trim();
    if (!q || sending || !API_URL || !visitorToken || offlineFallback) return;
    setInput('');
    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/public/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${visitorToken}`
        },
        body: JSON.stringify({ workspaceId: DEMO_WORKSPACE_ID, conversationId, body: q })
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (data.conversation?.id) setConversationId(data.conversation.id);
      const next: Message[] = [data.visitorMessage, data.aiMessage].filter(Boolean);
      setMessages((prev) => [...prev, ...next]);
      if (data.aiMessage?.answerReceipt) {
        setLatestReceipt(data.aiMessage.answerReceipt);
      }
    } catch {
      setOfflineFallback(true);
      setInput(q);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-4 rounded-2xl border border-[#27272A] bg-[#111114] p-4 shadow-2xl">
      <div className="lg:col-span-7 flex flex-col rounded-xl border border-[#27272A] bg-[#09090B] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#27272A] flex items-center justify-between bg-[#111114]">
          <div>
            <p className="text-sm font-semibold text-[#F8F6F0]">Pincup Live Concierge</p>
            <p className="text-xs text-[#A1A1AA]">Live chat demonstration</p>
          </div>
          {offlineFallback ? 'Demo unavailable' : visitorToken ? 'Connected' : 'Connecting…'}
        </div>

        <div className="p-4 space-y-3 h-72 overflow-y-auto">
          <div className="max-w-[85%] rounded-xl rounded-bl-sm border border-[#27272A] bg-[#18181B] px-3.5 py-2.5 text-sm text-[#F8F6F0]">
            Welcome to Pincup! Ask about our pricing, Answer Receipts, or Shadow DOM widget.
          </div>
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                m.senderType === 'visitor'
                  ? 'ml-auto bg-[#EF623E] text-white rounded-br-sm'
                  : 'bg-[#18181B] border border-[#27272A] text-[#F8F6F0] rounded-bl-sm'
              }`}
            >
              {m.body}
            </div>
          ))}
        </div>

        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {[
            'What are your pricing plans?',
            'How do Answer Receipts work?',
            'Talk to a human'
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => sendQuestion(preset)}
              className="text-xs px-2.5 py-1 rounded-full border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-[#F8F6F0] hover:border-[#3F3F46] cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3 border-t border-[#27272A] flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 rounded-lg border border-[#27272A] bg-[#111114] px-3 py-2 text-sm text-[#F8F6F0] placeholder:text-[#71717A] focus:border-[#EF623E] focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={sending || !input.trim() || !visitorToken || offlineFallback}>
            <Send size={14} />
            Send
          </Button>
        </form>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-[#27272A] bg-[#09090B] p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#A9C5A0]" />
              Live Answer Receipt
            </span>
            <Badge variant={latestReceipt ? 'sage' : 'outline'}>
              {latestReceipt ? `${Math.round(latestReceipt.confidence * 100)}% confidence` : 'Waiting'}
            </Badge>
          </div>

          {latestReceipt ? (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-[#27272A] bg-[#111114] p-3 space-y-1">
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Model</span>
                  <span className="font-mono text-[#F8F6F0]">{latestReceipt.model}</span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Tokens</span>
                  <span className="font-mono text-[#F8F6F0]">
                    {latestReceipt.promptTokens + latestReceipt.completionTokens}
                  </span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Status</span>
                  <span className="text-[#A9C5A0] capitalize">{latestReceipt.resolutionStatus}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[#A1A1AA] font-medium">Grounded Sources</p>
                {latestReceipt.sources?.length ? (
                  latestReceipt.sources.map((s, idx) => (
                    <div key={idx} className="rounded-lg border border-[#27272A] bg-[#111114] p-2.5">
                      <p className="font-medium text-[#F8F6F0] flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="text-[#A9C5A0]" />
                        {s.title}
                      </p>
                      <p className="mt-1 text-[#A1A1AA] line-clamp-2">{s.excerpt}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-amber-400">
                    No matching source found — conversation escalated to human & logged as a Knowledge Gap.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#27272A] p-4 text-xs text-[#A1A1AA] leading-relaxed">
              <Sparkles size={14} className="text-[#EF623E] mb-2" />
              Send a message on the left to inspect Pincup&apos;s transparent Answer Receipt — showing exact source
              excerpts, model metadata, and automatic escalation when knowledge is missing.
            </div>
          )}
        </div>

        <p className="mt-4 text-[11px] text-[#71717A]">
          Zero black-box replies. Every AI answer is auditable and tenant-isolated.
        </p>
      </div>
    </div>
  );
}
