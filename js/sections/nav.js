import { $, $$ } from '../core/dom.js';

export function initNav() {
  const nav = $('#nav'), toggle = $('.nav__toggle'), sheet = $('#sheet');
  const setOpen = (on) => {
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú');
    sheet.hidden = !on; nav.classList.toggle('is-open', on);
  };
  toggle.addEventListener('click', () => setOpen(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setOpen(false); toggle.focus(); } });
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => m.matches && setOpen(false));

  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // active section highlighting
  const links = $$('.nav__link');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.removeAttribute('aria-current'));
    map.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => io.observe(s));
}
