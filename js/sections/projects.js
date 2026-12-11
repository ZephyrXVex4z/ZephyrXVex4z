import { $, $$, escapeHTML as h } from '../core/dom.js';
import { env } from '../core/env.js';
import { PROJECTS } from '../data/projects.js';
import { tilt } from '../effects/tilt.js';
import { expandable } from '../effects/expand.js';
import { carousel } from '../effects/carousel.js';
import { flip } from '../effects/flip.js';
import { swipeDeck } from '../effects/swipe.js';

const img = (p, cls = '', eager = false) =>
  `<img class="${cls}" src="assets/projects/${p.id}.webp" alt="Vista del sitio ${h(p.name)}" width="960" height="600" ${eager ? '' : 'loading="lazy"'} decoding="async" draggable="false">`;
const ext = (p, label = 'Visitar sitio', cls = 'btn btn--primary btn--sm') =>
  `<a class="${cls} ripple press" href="${p.url}" target="_blank" rel="noopener noreferrer">${label} <svg class="i"><use href="#i-ext"/></svg></a>`;
const tags = (p) => `<ul class="tags">${p.tags.map((t) => `<li>${h(t)}</li>`).join('')}</ul>`;

/* ---------- Galería · CD01 Tilt + CD07 Depth + CD09 Expand ---------- */
function renderGrid() {
  const grid = $('.pgrid');
  grid.innerHTML = PROJECTS.map((p, i) => `
    <li>
      <article class="pcard depth-card" style="--hue:${p.hue}" data-id="${p.id}" aria-labelledby="pc-${p.id}">
        <div class="depth-l depth-l--1 pcard__shot">${img(p)}</div>
        <div class="depth-l depth-l--2 pcard__glyph" aria-hidden="true">${h(p.glyph)}</div>
        <div class="depth-l depth-l--3 pcard__body">
          <p class="pcard__meta mono"><span>${String(i + 1).padStart(2, '0')}</span>${h(p.category)}</p>
          <h3 class="pcard__name" id="pc-${p.id}">${h(p.name)}</h3>
          <p class="pcard__sum">${h(p.summary)}</p>
        </div>
        <div class="depth-l depth-l--4 pcard__actions">
          <button class="btn btn--ghost btn--sm ripple press pcard__open" type="button" aria-expanded="false" aria-label="Ver detalles de ${h(p.name)}"><svg class="i"><use href="#i-expand"/></svg>Detalles</button>
          ${ext(p, 'Visitar', 'btn btn--primary btn--sm')}
        </div>
        <span class="tilt-glare" aria-hidden="true"></span>
      </article>
    </li>`).join('');

  const panel = $('.expand'), inner = $('.expand__inner');
  const ex = expandable(panel, {
    backdrop: $('.expand-backdrop'),
    onOpen(card) {
      const p = PROJECTS.find((x) => x.id === card.dataset.id);
      inner.innerHTML = `
        <div class="expand__media">${img(p, '', true)}</div>
        <div class="expand__body">
          <button class="round ripple press expand__close" type="button" data-close aria-label="Cerrar detalle"><svg class="i"><use href="#i-close"/></svg></button>
          <p class="pcard__meta mono"><span>${h(p.domain)}</span>${h(p.category)}</p>
          <h3 class="expand__title" id="expand-title">${h(p.name)}</h3>
          <p class="expand__sum">${h(p.summary)}</p>
          <ul class="expand__details">${p.details.map((d) => `<li>${h(d)}</li>`).join('')}</ul>
          ${tags(p)}
          <div class="expand__actions">${ext(p, `Abrir ${h(p.domain)}`, 'btn btn--primary')}<button class="btn btn--ghost ripple press" type="button" data-close>Volver</button></div>
        </div>`;
    },
  });
  $$('.pcard', grid).forEach((card) => {
    tilt(card, { max: 10 });
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;           // "Visitar" goes straight to the site
      ex.show(card);
    });
    // the card itself proxies focus to its button for keyboard users
  });
  $$('.pcard__open', grid).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); ex.show(b.closest('.pcard')); }));
}

/* ---------- Recorrido · TC06 Carousel + CD08 Flip ---------- */
function renderTour() {
  const track = $('.car-track');
  track.innerHTML = PROJECTS.map((p, i) => `
    <li class="car-slide" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${PROJECTS.length}: ${h(p.name)}">
      <div class="flip-card" role="button" tabindex="0" aria-pressed="false" aria-label="${h(p.name)} — girar tarjeta" style="--hue:${p.hue}">
        <div class="flip-inner">
          <div class="flip-face flip-front">
            <div class="flip-front__shot">${img(p)}</div>
            <div class="flip-front__body">
              <p class="pcard__meta mono"><span>${String(i + 1).padStart(2, '0')}</span>${h(p.category)}</p>
              <h3 class="flip-front__name">${h(p.name)}</h3>
              <p class="flip-hint mono"><svg class="i"><use href="#i-flip"/></svg>Toca para girar</p>
            </div>
          </div>
          <div class="flip-face flip-back">
            <p class="pcard__meta mono"><span>${h(p.domain)}</span></p>
            <h3 class="flip-back__name">${h(p.name)}</h3>
            <p class="flip-back__sum">${h(p.summary)}</p>
            ${tags(p)}
            <div class="flip-back__actions">${ext(p)}<span class="flip-hint mono"><svg class="i"><use href="#i-flip"/></svg>Volver</span></div>
          </div>
        </div>
      </div>
    </li>`).join('');
  const vp = $('.car-vp');
  const flips = [];
  const car = carousel(vp, {
    track, prev: $('.car-prev'), next: $('.car-next'), dots: $('.car-dots'),
    onChange: () => flips.forEach((f) => f.reset()),
  });
  $$('.flip-card', track).forEach((c) => flips.push(flip(c, { guard: () => !car.dragged() })));
  return car;
}

/* ---------- Deslizar · TC05 Swipe ---------- */
function renderDeck() {
  const stack = $('.swipe-stack');
  stack.innerHTML = PROJECTS.map((p, i) => `
    <article class="swipe-card" style="--hue:${p.hue}" data-i="${i}" aria-label="${h(p.name)}">
      <span class="stamp stamp--l mono">Siguiente</span><span class="stamp stamp--r mono">Siguiente</span>
      <div class="swipe-card__shot">${img(p)}</div>
      <div class="swipe-card__body">
        <p class="pcard__meta mono"><span>${String(i + 1).padStart(2, '0')}</span>${h(p.category)}</p>
        <h3 class="swipe-card__name">${h(p.name)}</h3>
        <p class="swipe-card__sum">${h(p.summary)}</p>
      </div>
    </article>`).join('');
  const count = $('.deck__count'), open = $('.deck-open');
  const deck = swipeDeck(stack, {
    onChange(top) {
      const p = PROJECTS[+top.dataset.i];
      count.textContent = `${String(+top.dataset.i + 1).padStart(2, '0')} / ${String(PROJECTS.length).padStart(2, '0')}`;
      open.href = p.url; open.setAttribute('aria-label', `Abrir sitio de ${p.name}`);
    },
  });
  $('.deck-next').addEventListener('click', deck.next);
  $('.deck-prev').addEventListener('click', deck.prev);
}

/* ---------- view tabs ---------- */
function initTabs() {
  const tabs = $$('.view-tab'), pill = $('.views__pill');
  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    pill.style.setProperty('--x', tab.offsetLeft + 'px'); pill.style.setProperty('--w', tab.offsetWidth + 'px');
    if (focus) tab.focus();
    dispatchEvent(new Event('resize')); // let newly shown views re-measure
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // touch-first screens start on the carousel tour; mouse screens on the 3D gallery
  select(env.coarse && innerWidth < 900 ? tabs[1] : tabs[0]);
  new ResizeObserver(() => { const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true'); pill.style.setProperty('--x', t.offsetLeft + 'px'); pill.style.setProperty('--w', t.offsetWidth + 'px'); }).observe($('.views'));
}

export function initProjects() {
  renderGrid(); renderTour(); renderDeck(); initTabs();
}
