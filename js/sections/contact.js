import { $, $$ } from '../core/dom.js';
import { dynamicLight } from '../effects/light.js';

export function initContact() {
  // CD·11 on the featured cards (mail card + Effect Lab card)
  $$('.lightcard').forEach((c) => dynamicLight(c, { items: '.lit-c, .fx-item', height: 0.5, soft: 10 }));

  const btn = $('.copy-btn'), label = btn.querySelector('span'), status = $('.copy-status');
  const icon = btn.querySelector('use');
  let t = 0;
  const done = (ok) => {
    btn.classList.toggle('is-done', ok);
    icon.setAttribute('href', ok ? '#i-check' : '#i-copy');
    label.textContent = ok ? 'Copiado' : 'Copiar';
    status.textContent = ok ? 'Correo copiado al portapapeles.' : 'No se pudo copiar automáticamente: selecciona la dirección de arriba.';
    clearTimeout(t); t = setTimeout(() => { btn.classList.remove('is-done'); icon.setAttribute('href', '#i-copy'); label.textContent = 'Copiar'; status.textContent = ''; }, 2600);
  };
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return done(true); }
      throw new Error('no clipboard');
    } catch {
      // fallback for sandboxed frames
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {}
      ta.remove(); done(ok);
    }
  });
}
