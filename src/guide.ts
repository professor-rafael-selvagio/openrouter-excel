document.addEventListener('DOMContentLoaded', () => {
  // Print / Save as PDF buttons
  document.querySelectorAll<HTMLButtonElement>('[data-print-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.print();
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

  // Image Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img') as HTMLImageElement | null;
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  function closeLightbox() {
    lightbox?.classList.remove('open');
  }

  document.querySelectorAll<HTMLImageElement>('img[data-zoom]').forEach((img) => {
    img.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.dataset.caption || img.alt;
      lightbox.classList.add('open');
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});
