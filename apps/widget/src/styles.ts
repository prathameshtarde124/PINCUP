export function buildWidgetStyles(primaryColor: string, position: 'bottom-right' | 'bottom-left'): string {
  const side = position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;';
  return `
    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #F8F6F0;
      z-index: 2147483000;
    }
    * { box-sizing: border-box; }
    .pc-root {
      position: fixed;
      bottom: 20px;
      ${side}
      z-index: 2147483000;
      display: flex;
      flex-direction: column;
      align-items: ${position === 'bottom-left' ? 'flex-start' : 'flex-end'};
      gap: 12px;
    }
    .pc-launcher {
      height: 54px;
      min-width: 54px;
      padding: 0 18px;
      border-radius: 9999px;
      border: 1px solid rgba(255,255,255,0.16);
      background: ${primaryColor};
      color: #FFFFFF;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease;
      font-size: 14px;
      font-weight: 600;
    }
    .pc-launcher:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(0,0,0,0.45); }
    .pc-badge {
      width: 9px;
      height: 9px;
      border-radius: 9999px;
      background: #A9C5A0;
      box-shadow: 0 0 0 3px rgba(169,197,160,0.28);
    }
    .pc-window {
      width: min(380px, calc(100vw - 24px));
      height: min(560px, calc(100vh - 104px));
      background: #09090B;
      border: 1px solid #27272A;
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0,0,0,0.55);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: pc-in 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes pc-in {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .pc-header {
      padding: 14px 16px;
      background: #111114;
      border-bottom: 1px solid #27272A;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .pc-title { font-size: 14px; font-weight: 600; color: #F8F6F0; margin: 0; }
    .pc-sub { font-size: 12px; color: #A1A1AA; margin: 2px 0 0; }
    .pc-close {
      background: transparent;
      border: 1px solid #27272A;
      color: #A1A1AA;
      width: 28px;
      height: 28px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 15px;
      line-height: 1;
    }
    .pc-close:hover { color: #F8F6F0; border-color: #3F3F46; }
    .pc-tabs {
      display: flex;
      gap: 4px;
      padding: 8px 12px;
      background: #0D0D10;
      border-bottom: 1px solid #27272A;
    }
    .pc-tab {
      flex: 1;
      padding: 6px 8px;
      font-size: 12px;
      font-weight: 500;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: #A1A1AA;
      cursor: pointer;
    }
    .pc-tab.active { background: #18181B; color: #F8F6F0; border: 1px solid #27272A; }
    .pc-body {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pc-msg {
      max-width: 84%;
      padding: 10px 12px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.45;
      word-break: break-word;
    }
    .pc-msg.visitor {
      align-self: flex-end;
      background: ${primaryColor};
      color: #FFFFFF;
      border-bottom-right-radius: 4px;
    }
    .pc-msg.ai, .pc-msg.agent {
      align-self: flex-start;
      background: #18181B;
      color: #F8F6F0;
      border: 1px solid #27272A;
      border-bottom-left-radius: 4px;
    }
    .pc-meta {
      font-size: 10px;
      color: #A1A1AA;
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .pc-receipt-pill {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 9999px;
      background: rgba(169,197,160,0.14);
      color: #A9C5A0;
      border: 1px solid rgba(169,197,160,0.3);
      font-size: 10px;
    }
    .pc-form {
      padding: 10px 12px;
      border-top: 1px solid #27272A;
      background: #111114;
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .pc-input {
      flex: 1;
      background: #09090B;
      border: 1px solid #27272A;
      color: #F8F6F0;
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 13px;
      outline: none;
    }
    .pc-input:focus { border-color: ${primaryColor}; }
    .pc-send {
      background: ${primaryColor};
      color: #FFFFFF;
      border: none;
      border-radius: 10px;
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .pc-send:disabled { opacity: 0.5; cursor: not-allowed; }
    .pc-footer {
      text-align: center;
      padding: 6px 12px;
      font-size: 11px;
      color: #71717A;
      background: #09090B;
      border-top: 1px solid #18181B;
    }
    .pc-footer a { color: #A1A1AA; text-decoration: none; }
    .pc-footer a:hover { color: #F8F6F0; }
    .pc-card {
      padding: 10px 12px;
      border-radius: 10px;
      background: #18181B;
      border: 1px solid #27272A;
      font-size: 12px;
    }
    .pc-card h4 { margin: 0 0 4px; font-size: 13px; color: #F8F6F0; }
    .pc-card p { margin: 0; color: #A1A1AA; line-height: 1.4; }
  `;
}
