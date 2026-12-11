// ZEPHYR 2.0 — entry point. Every effect is a module ported from EFFECT LAB and wired here.
import { $, $$, escapeHTML as h } from './core/dom.js';
import { initRipple } from './effects/ripple.js';
import { initPress } from './effects/press.js';
import { touchTilt } from './effects/touch-tilt.js';
import { proximity } from './effects/proximity.js';
import { refractionLens } from './effects/refraction.js';
import { initNav } from './sections/nav.js';
import { initHero } from './sections/hero.js';
import { initProjects } from './sections/projects.js';
import { initContact } from './sections/contact.js';
import { TECH } from './data/tech.js';
import { REPOS } from './data/repos.js';

const FX = [
  ['CU·05', 'Spotlight', 'Inicio', '#inicio'],
  ['CD·11', 'Iluminación dinámica', 'Inicio y tarjetas destacadas', '#inicio'],
  ['TC·08', 'Campo reactivo multitouch', 'Fondo del inicio', '#inicio'],
  ['TC·01', 'Ripple', 'Navegación y botones', '#nav'],
  ['TC·02', 'Feedback al presionar', 'Navegación y botones', '#nav'],
  ['TC·04', 'Inclinación táctil', 'Tarjeta de identidad', '#sobre'],
  ['CD·01', '3D Tilt', 'Galería de proyectos', '#proyectos'],
  ['CD·07', 'Depth Card', 'Galería de proyectos', '#proyectos'],
  ['CD·09', 'Expandable Card', 'Detalle de proyecto', '#proyectos'],
  ['TC·06', 'Carrusel táctil', 'Vista Recorrido', '#proyectos'],
  ['CD·08', 'Flip Card', 'Vista Recorrido', '#proyectos'],
  ['TC·05', 'Swipe entre tarjetas', 'Vista Deslizar', '#proyectos'],
  ['CU·06', 'Hover por proximidad', 'Tecnologías, repos y redes', '#stack'],
  ['3D·03', 'Refracción', 'Experimentos', '#experimentos'],
];

function renderTech() {
  $('.tech').innerHTML = TECH.map((g) => `
    <div class="tech__group">
      <h3 class="tech__label mono">${h(g.group)}</h3>
      <ul class="tech__list">${g.items.map(([n, d]) => `<li class="prox tchip"><strong>${h(n)}</strong><span>${h(d)}</span></li>`).join('')}</ul>
    </div>`).join('');
  proximity($('.tech'), $$('.tchip'), { radius: 240 });
}
function renderLab() {
  $('.fxmap').innerHTML = FX.map(([c, n, w, href]) => `<li><a class="fx-item ripple press" href="${href}"><span class="mono fx-code">${c}</span><span class="fx-name">${n}</span><span class="fx-where">${w}</span></a></li>`).join('');
  // Lock drawn inline (not <use>) so the shackle can animate on its own.
  const LOCK = '<svg class="i repo__lock" viewBox="0 0 24 24" aria-hidden="true"><path class="repo__shackle" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M12 15.2v2.2"/></svg>';
  $('.repos').innerHTML = REPOS.map((r) => r.private
    ? `<li><div class="prox repo repo--private${r.soon ? ' repo--soon' : ''} press" tabindex="0" aria-label="${h(r.name)}, repositorio privado${r.soon ? ', público pronto' : ''}">${LOCK}<span class="repo__body"><span class="repo__name">${h(r.name)}</span><span class="repo__lang mono">${h(r.lang)}</span></span>${r.soon ? '<span class="repo__badge repo__badge--soon mono" aria-hidden="true">Público pronto<i>.</i><i>.</i><i>.</i></span>' : '<span class="repo__badge mono" aria-hidden="true">Privado</span>'}</div></li>`
    : `<li><a class="prox repo ripple press" href="${r.url}" title="${h(r.name)}" target="_blank" rel="noopener noreferrer"><svg class="i"><use href="#i-gh"/></svg><span class="repo__name">${h(r.name)}</span><span class="repo__lang mono">${h(r.lang)}</span></a></li>`).join('');
  proximity($('.repos'), $$('.repo'), { radius: 200 });
  proximity($('.socials'), $$('.social'), { radius: 260, ghost: false });
}

function boot() {
  document.documentElement.classList.add('js');
  initRipple(); initPress(); initNav(); initHero();
  touchTilt($('.idcard-stage'), $('.idcard'), { max: 22, gyroBtn: $('.gyro-btn'), status: $('.gyro-status') });
  initProjects(); renderTech(); renderLab(); initContact();
  try { refractionLens($('.lens__canvas'), { status: $('.lens__status') }); } catch (err) { console.error('[refraction]', err); $('.lens').classList.add('is-nogl'); }
  $$('.year').forEach((y) => (y.textContent = new Date().getFullYear()));
  // reveal-on-scroll (pure CSS transition, toggled once)
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
}
boot();
