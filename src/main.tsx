import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { isExcelHostAvailable } from './excel/executor';
import { APP_VERSION } from './version';
import './styles.css';

async function checkFreshVersion(): Promise<boolean> {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { version?: string };
    if (data.version && data.version !== APP_VERSION) {
      const url = new URL(window.location.href);
      if (url.searchParams.get('v') !== data.version) {
        url.searchParams.set('v', data.version);
        window.location.replace(url.toString());
        return true;
      }
    }
  } catch {
    // Ignore offline / dev server without version.json
  }
  return false;
}

let rendered = false;

async function renderApp() {
  if (rendered) return;
  rendered = true;

  if (await checkFreshVersion()) {
    return;
  }

  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App isExcelHost={isExcelHostAvailable()} />
    </React.StrictMode>
  );
}

if (typeof Office !== 'undefined' && typeof Office.onReady === 'function') {
  Office.onReady(() => {
    void renderApp();
  });
  window.setTimeout(() => {
    void renderApp();
  }, 1500);
} else {
  void renderApp();
}
