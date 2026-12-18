import { render } from 'preact';
import { Widget } from './Widget';

export interface MountOptions {
  workspaceId: string;
  apiUrl: string;
  defaultOpen?: boolean;
}

export function mountPincupWidget(options: MountOptions) {
  const existing = document.getElementById('pincup-widget-host');
  if (existing) existing.remove();

  const host = document.createElement('div');
  host.id = 'pincup-widget-host';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });
  const container = document.createElement('div');
  shadow.appendChild(container);

  render(
    <Widget
      workspaceId={options.workspaceId}
      apiUrl={options.apiUrl}
      defaultOpen={options.defaultOpen}
    />,
    container
  );
}

declare global {
  interface Window {
    PincupWidget?: { mount: typeof mountPincupWidget };
  }
}

window.PincupWidget = { mount: mountPincupWidget };

// Auto-mount if loaded via <script src="..." data-account-id="...">
(function autoMount() {
  if (typeof document === 'undefined') return;
  const script =
    (document.currentScript as HTMLScriptElement | null) ??
    document.querySelector<HTMLScriptElement>('script[data-account-id]');
  if (!script) return;
  const workspaceId = script.getAttribute('data-account-id');
  if (!workspaceId) return;
  const apiUrl = script.getAttribute('data-api-url') ?? new URL(script.src).origin;
  const run = () => mountPincupWidget({ workspaceId, apiUrl });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
