import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { isExcelHostAvailable } from './excel/executor';
import './styles.css';

let rendered = false;

function renderApp() {
  if (rendered) return;
  rendered = true;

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
    renderApp();
  });
  // Fallback if Office.onReady takes too long in browser preview
  window.setTimeout(renderApp, 1500);
} else {
  renderApp();
}
