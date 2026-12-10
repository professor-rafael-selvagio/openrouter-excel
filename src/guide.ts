document.addEventListener('DOMContentLoaded', () => {
  // Print / Save as PDF buttons
  document.querySelectorAll<HTMLButtonElement>('[data-print-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.print();
    });
  });

  // OS installation tabs (Windows / macOS / Excel Web)
  const tabButtons = document.querySelectorAll<HTMLButtonElement>('[data-os-tab]');
  const tabPanels = document.querySelectorAll<HTMLElement>('[data-os-panel]');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.osTab;
      if (!target) return;

      tabButtons.forEach((b) => {
        const active = b.dataset.osTab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      tabPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.osPanel === target);
      });
    });
  });

  // Copy buttons for prompts and paths
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;

      const original = btn.textContent ?? 'Copiar';
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copiado!';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        btn.textContent = 'Selecione e copie';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      }
    });
  });
});
