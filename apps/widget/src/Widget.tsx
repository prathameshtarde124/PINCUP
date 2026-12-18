import React, { useEffect, useRef, useState } from 'react';
import type { Message, WidgetConfig } from '@pincup/types';
import { buildWidgetStyles } from './styles';

interface WidgetProps {
  workspaceId: string;
  apiUrl: string;
  defaultOpen?: boolean;
}

export const Widget: React.FC<WidgetProps> = ({ workspaceId, apiUrl, defaultOpen = false }) => {
  const base = apiUrl.replace(/\/+$/, '');
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<'chat' | 'help' | 'lead'>('chat');
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [visitorToken, setVisitorToken] = useState<string | undefined>(undefined);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [helpQuery, setHelpQuery] = useState('');
  const [helpResults, setHelpResults] = useState<Array<{ id: string; title: string; excerpt: string }>>([]);
  const [leadEmail, setLeadEmail] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadReq, setLeadReq] = useState('');
  const [leadSent, setLeadSent] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${base}/api/v1/public/widget-config/${workspaceId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg: WidgetConfig | null) => {
        if (cfg) setConfig(cfg);
      })
      .catch(() => {});

    fetch(`${base}/api/v1/public/widget-ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workspaceId, host: window.location.hostname })
    }).catch(() => {});
  }, [base, workspaceId]);

  useEffect(() => {
    if (!open || visitorToken) return;
    const stored = window.localStorage.getItem(`pincup_vt_${workspaceId}`) ?? undefined;
    fetch(`${base}/api/v1/public/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceId,
        visitorToken: stored,
        currentUrl: window.location.href,
        browser: navigator.userAgent.slice(0, 60)
      })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setVisitorToken(data.visitorToken);
        window.localStorage.setItem(`pincup_vt_${workspaceId}`, data.visitorToken);
        if (data.conversation) {
          setConversationId(data.conversation.id);
          setMessages(data.conversation.messages ?? []);
        }
      })
      .catch(() => {});
  }, [open, visitorToken, base, workspaceId]);

  useEffect(() => {
    if (!visitorToken || !conversationId) return;
    const wsUrl = base.replace(/^http/, 'ws') + `/ws?token=${encodeURIComponent(visitorToken)}&role=visitor&conversationId=${encodeURIComponent(conversationId)}`;
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (ev) => {
      try {
        const frame = JSON.parse(ev.data as string) as { event: string; payload: Message };
        if (frame.event === 'message:created' && frame.payload?.id) {
          setMessages((prev) => (prev.some((m) => m.id === frame.payload.id) ? prev : [...prev, frame.payload]));
        }
      } catch {
        // ignore malformed frames
      }
    };
    return () => ws.close();
  }, [visitorToken, conversationId, base]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, open, typing]);

  useEffect(() => {
    if (tab !== 'help') return;
    fetch(`${base}/api/v1/public/help-search/${workspaceId}?q=${encodeURIComponent(helpQuery)}`)
      .then((r) => (r.ok ? r.json() : { results: [] }))
      .then((d) => setHelpResults(d.results ?? []))
      .catch(() => {});
  }, [tab, helpQuery, base, workspaceId]);

  const primary = config?.primaryColor ?? '#EF623E';
  const position = config?.position === 'bottom-left' ? 'bottom-left' : 'bottom-right';

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !visitorToken || sending) return;
    setInput('');
    setSending(true);
    setTyping(true);
    const clientMessageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    try {
      const res = await fetch(`${base}/api/v1/public/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${visitorToken}`
        },
        body: JSON.stringify({ workspaceId, conversationId, clientMessageId, body: text })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.conversation?.id) setConversationId(data.conversation.id);
        const incoming: Message[] = [data.visitorMessage, data.aiMessage].filter(Boolean);
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          return [...prev, ...incoming.filter((m) => !ids.has(m.id))];
        });
      }
    } finally {
      setSending(false);
      setTyping(false);
    }
  }

  async function handleVerifyOutcome(outcome: 'solved' | 'not_solved') {
    if (!visitorToken || !conversationId) return;
    await fetch(`${base}/api/v1/public/verify-confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${visitorToken}`
      },
      body: JSON.stringify({ conversationId, outcome })
    });
  }

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!leadEmail.trim()) return;
    const res = await fetch(`${base}/api/v1/public/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workspaceId,
        conversationId,
        name: leadName || undefined,
        email: leadEmail,
        requirements: leadReq || undefined
      })
    });
    if (res.ok) setLeadSent(true);
  }

  return (
    <>
      <style>{buildWidgetStyles(primary, position)}</style>
      <div className="pc-root">
        {open && (
          <div className="pc-window" role="dialog" aria-label={config?.title ?? 'Pincup Chat'}>
            <div className="pc-header">
              <div>
                <p className="pc-title">{config?.title ?? 'Pincup Support'}</p>
                <p className="pc-sub">{config?.subtitle ?? 'Ask us anything'}</p>
              </div>
              <button className="pc-close" onClick={() => setOpen(false)} aria-label="Close chat">
                ×
              </button>
            </div>

            <div className="pc-tabs">
              <button className={`pc-tab ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>
                Chat
              </button>
              {config?.helpSearchEnabled !== false && (
                <button className={`pc-tab ${tab === 'help' ? 'active' : ''}`} onClick={() => setTab('help')}>
                  Help
                </button>
              )}
              {config?.leadCaptureEnabled !== false && (
                <button className={`pc-tab ${tab === 'lead' ? 'active' : ''}`} onClick={() => setTab('lead')}>
                  Contact
                </button>
              )}
            </div>

            {tab === 'chat' && (
              <>
                <div className="pc-body" ref={bodyRef}>
                  <div className="pc-msg ai">
                    {config?.welcomeMessage ?? 'Hi! How can we help you today?'}
                  </div>
                  {messages.map((m) => (
                    <div key={m.id} className={`pc-msg ${m.senderType}`}>
                      <div>{m.body}</div>
                      {m.senderType === 'ai' && m.answerReceipt && (
                        <div className="pc-meta">
                          <span className="pc-receipt-pill">
                            {m.answerReceipt.sources?.length
                              ? `${m.answerReceipt.sources.length} source(s) · ${Math.round(m.answerReceipt.confidence * 100)}%`
                              : 'Escalated to human'}
                          </span>
                          <button
                            type="button"
                            className="pc-receipt-pill"
                            style={{ cursor: 'pointer', marginLeft: '4px' }}
                            onClick={() => handleVerifyOutcome('solved')}
                          >
                            Solved
                          </button>
                          <button
                            type="button"
                            className="pc-receipt-pill"
                            style={{ cursor: 'pointer', marginLeft: '4px' }}
                            onClick={() => handleVerifyOutcome('not_solved')}
                          >
                            Need human
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {typing && <div className="pc-msg ai">Thinking…</div>}
                </div>
                <form className="pc-form" onSubmit={handleSend}>
                  <input
                    className="pc-input"
                    value={input}
                    onInput={(e) => setInput((e.target as HTMLInputElement).value)}
                    placeholder="Write a message..."
                    aria-label="Message input"
                  />
                  <button className="pc-send" type="submit" disabled={sending || !input.trim()}>
                    Send
                  </button>
                </form>
              </>
            )}

            {tab === 'help' && (
              <div className="pc-body">
                <input
                  className="pc-input"
                  value={helpQuery}
                  onInput={(e) => setHelpQuery((e.target as HTMLInputElement).value)}
                  placeholder="Search help articles..."
                />
                {helpResults.map((r) => (
                  <div key={r.id} className="pc-card">
                    <h4>{r.title}</h4>
                    <p>{r.excerpt}</p>
                  </div>
                ))}
                {helpResults.length === 0 && (
                  <div className="pc-card">
                    <p>No matching articles yet. Ask us in the Chat tab!</p>
                  </div>
                )}
              </div>
            )}

            {tab === 'lead' && (
              <div className="pc-body">
                {leadSent ? (
                  <div className="pc-card">
                    <h4>Thanks! We received your details.</h4>
                    <p>A teammate will follow up at {leadEmail} shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleLeadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input
                      className="pc-input"
                      placeholder="Your name"
                      value={leadName}
                      onInput={(e) => setLeadName((e.target as HTMLInputElement).value)}
                    />
                    <input
                      className="pc-input"
                      type="email"
                      required
                      placeholder="Work email *"
                      value={leadEmail}
                      onInput={(e) => setLeadEmail((e.target as HTMLInputElement).value)}
                    />
                    <input
                      className="pc-input"
                      placeholder="What are you looking to solve?"
                      value={leadReq}
                      onInput={(e) => setLeadReq((e.target as HTMLInputElement).value)}
                    />
                    <button className="pc-send" type="submit">
                      Request Follow-Up
                    </button>
                  </form>
                )}
              </div>
            )}

            {config?.showBranding !== false && (
              <div className="pc-footer">
                <a href="https://pincup.app" target="_blank" rel="noreferrer">
                  ⚡ Powered by Pincup
                </a>
              </div>
            )}
          </div>
        )}

        <button
          className="pc-launcher"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close Pincup chat' : 'Open Pincup chat'}
        >
          <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M7 10.5C7 9.67 7.67 9 8.5 9H21.5C22.33 9 23 9.67 23 10.5V16.5C23 20.64 19.64 24 15.5 24H12.2L8.3 26.8C7.76 27.18 7 26.8 7 26.14V10.5Z"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M23 12H25C26.66 12 28 13.34 28 15C28 16.66 26.66 18 25 18H23" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="15" cy="6.5" r="3" fill="#FFFFFF" />
          </svg>
          {!open && <span className="pc-badge" />}
        </button>
      </div>
    </>
  );
};
