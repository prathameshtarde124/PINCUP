import type { Conversation, Message, Visitor, WidgetConfig } from '@pincup/types';

export interface PincupClientOptions {
  apiUrl: string;
  workspaceId: string;
  visitorToken?: string;
}

export class PincupClient {
  private readonly apiUrl: string;
  private readonly workspaceId: string;
  private visitorToken?: string;

  constructor(options: PincupClientOptions) {
    this.apiUrl = options.apiUrl.replace(/\/+$/, '');
    this.workspaceId = options.workspaceId;
    this.visitorToken = options.visitorToken;
  }

  setVisitorToken(token: string) {
    this.visitorToken = token;
  }

  async fetchWidgetConfig(): Promise<WidgetConfig> {
    const res = await fetch(`${this.apiUrl}/api/v1/public/widget-config/${this.workspaceId}`);
    if (!res.ok) throw new Error(`Failed to fetch widget config (${res.status})`);
    return res.json() as Promise<WidgetConfig>;
  }

  async initSession(payload: {
    name?: string;
    email?: string;
    currentUrl?: string;
    os?: string;
    browser?: string;
  }): Promise<{ visitor: Visitor; visitorToken: string; conversation: Conversation | null }> {
    const res = await fetch(`${this.apiUrl}/api/v1/public/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceId: this.workspaceId,
        visitorToken: this.visitorToken,
        ...payload
      })
    });
    if (!res.ok) throw new Error(`Failed to initialize visitor session (${res.status})`);
    const data = (await res.json()) as {
      visitor: Visitor;
      visitorToken: string;
      conversation: Conversation | null;
    };
    this.visitorToken = data.visitorToken;
    return data;
  }

  async sendMessage(body: string, conversationId?: string): Promise<{
    conversation: Conversation;
    visitorMessage: Message;
    aiMessage?: Message | null;
  }> {
    const res = await fetch(`${this.apiUrl}/api/v1/public/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.visitorToken ? { Authorization: `Bearer ${this.visitorToken}` } : {})
      },
      body: JSON.stringify({
        workspaceId: this.workspaceId,
        conversationId,
        body
      })
    });
    if (!res.ok) throw new Error(`Failed to send message (${res.status})`);
    return res.json() as Promise<{
      conversation: Conversation;
      visitorMessage: Message;
      aiMessage?: Message | null;
    }>;
  }
}
