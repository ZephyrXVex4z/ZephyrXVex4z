import { $ } from '../core/dom.js';
import { spotlight } from '../effects/spotlight.js';
import { dynamicLight } from '../effects/light.js';
import { touchField } from '../effects/touch-field.js';

export function initHero() {
  const hero = $('.hero');
  // CU·05 — one light that follows pointer/finger; CD·11 reuses it as the light source
  const src = spotlight(hero);
  dynamicLight($('.hero__lights'), { items: '.lit', height: 0.9, soft: 12, source: src });
  // TC·08 — dot field, reading every pointer over the hero (multitouch)
  const field = touchField($('.hero__field'), { surface: hero, radius: 130, badge: $('.field-count') });

  // On touch screens the hero scrolls normally (pan-y). "Jugar con el campo" locks the
  // gesture so several fingers can play with the field; tapping again releases it.
  const btn = $('.field-toggle'), label = $('.field-toggle__label');
  btn.addEventListener('click', () => {
    const on = !hero.classList.contains('is-playing');
    hero.classList.toggle('is-playing', on);
    btn.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Salir del campo' : 'Jugar con el campo';
    if (!on) field.clear();
  });
}
