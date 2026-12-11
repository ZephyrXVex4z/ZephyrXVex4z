# ZEPHYR — Personal Portfolio 2.0

> **IN SEARCH OF A NEARER FUTURE** · Zephyr, desarrollador independiente.

Segunda versión del portafolio, construida **desde cero**: nueva arquitectura, sistema visual (tinta nocturna + hielo/lila), tipografía e interacción. No reutiliza ni modifica la página personal anterior (`ZephyrXVex4z.github.io`).

## Ejecutar

Sitio estático con módulos ES, sin dependencias ni build.

```bash
cd zephyr-portfolio
python3 -m http.server 8080      # o: npx serve .
# abrir http://localhost:8080
```

> Debe servirse por HTTP (los módulos ES no cargan con `file://`). Para publicar en GitHub Pages / Cloudflare Pages / Vercel basta subir la carpeta tal cual.

## Estructura

```
index.html                 HTML semántico (header, main > section, footer)
css/
  fonts.css                Fuentes autoalojadas (Cabinet Grotesk, General Sans, JetBrains Mono)
  tokens.css               Variables: color, tipografía fluida, espaciado, movimiento
  base.css  layout.css     Reset, botones, navegación, footer
  effects.css              Estilos de los efectos
  sections.css             Hero, Sobre mí, Proyectos, Tecnologías, Experimentos, Contacto
js/
  main.js                  Punto de entrada
  core/loop.js             Bucle rAF compartido (de EFFECT LAB): pausa fuera de pantalla y en pestaña oculta
  core/env.js  core/dom.js Detección de entorno (reduced motion, puntero fino/táctil, DPR) y utilidades
  effects/*.js             Un módulo por efecto (ver tabla)
  sections/*.js            Montaje de cada sección
  data/projects.js         Proyectos  ← editar aquí
  data/tech.js             Tecnologías ← editar aquí
  data/repos.js            Repositorios de GitHub (los privados se muestran con candado, sin enlace)
assets/projects/*.webp     Capturas reales de cada sitio (960×600)
assets/fonts/              Fuentes woff2
```

## Efectos implementados (exclusivamente de EFFECT LAB)

En el sitio, la sección 4 (Experimentos) presenta esta colección con el nombre **Zephyr Blows**.

Cada módulo es un port de la implementación original de EFFECT LAB (`js/modules/cursor.js`, `touch.js`, `cards.js`), conservando su mecánica (lerps, física, constantes); sólo se adaptaron colores, tamaños y el contenido.

| Código | Efecto | Módulo | Dónde |
|---|---|---|---|
| CU·05 | Spotlight | `effects/spotlight.js` | Hero: luz que sigue cursor/dedo y revela una retícula; deriva sola en reposo |
| CD·11 | Iluminación dinámica | `effects/light.js` | Hero (fichas que proyectan sombra desde la luz del spotlight), tarjeta de correo y tarjeta Effect Lab |
| TC·08 | Campo reactivo multitouch | `effects/touch-field.js` | Fondo del hero; en táctil, «Jugar con el campo» bloquea el gesto para usar varios dedos |
| TC·01 | Ripple | `effects/ripple.js` | Navegación, botones, enlaces y tarjetas (delegado en `.ripple`) |
| TC·02 | Feedback al presionar | `effects/press.js` | Navegación y botones (delegado en `.press`) |
| TC·04 | Inclinación táctil | `effects/touch-tilt.js` | Tarjeta de identidad en «Sobre mí» (arrastre, flechas y giroscopio opcional) |
| CD·01 | 3D Tilt | `effects/tilt.js` | Galería de proyectos (con brillo dinámico) |
| CD·07 | Depth Card | CSS `.depth-l--1…4` | Capas en profundidad dentro de cada tarjeta de la galería |
| CD·09 | Expandable Card | `effects/expand.js` | Detalle de proyecto (técnica FLIP desde la tarjeta; Esc o fondo para cerrar) |
| TC·06 | Carrusel táctil | `effects/carousel.js` | Vista «Recorrido» (inercia, rebote, snap, flechas, puntos) |
| CD·08 | Flip Card | `effects/flip.js` | Tarjetas del recorrido (toque/Enter; no gira si arrastraste) |
| TC·05 | Swipe entre tarjetas | `effects/swipe.js` | Vista «Deslizar» (pila infinita, botones y flechas) |
| CU·06 | Hover por proximidad | `effects/proximity.js` | Tecnologías, repositorios y redes sociales |
| 3D·03 | Refracción | `effects/refraction.js` | Tarjeta Zephyr Blows en «Experimentos»: lente WebGL con aberración cromática que sigue cursor/dedo o flechas |

## Responsive y táctil

- Probado en 320, 375, 390, 768, 1280 y 1440 px, sin desplazamiento horizontal.
- Nada depende sólo de hover: en táctil el tilt reacciona al dedo, la proximidad tiene una fuente "fantasma" y las tarjetas se giran o expanden con toque.
- Las zonas interactivas usan `touch-action: pan-y` para no bloquear el scroll vertical; sólo el campo en modo juego, la tarjeta de identidad y la tarjeta superior del swipe capturan el gesto.
- En móvil la vista de proyectos inicia en «Recorrido»; en escritorio, en «Galería».

## Rendimiento y accesibilidad

- Un solo bucle `requestAnimationFrame`; cada efecto se pausa fuera de pantalla (IntersectionObserver) y con la pestaña oculta.
- DPR del canvas limitado y menos puntos en equipos modestos; posiciones cacheadas en proximidad e iluminación.
- `prefers-reduced-motion`: se detienen las animaciones ambientales (deriva del spotlight/luz, fantasma del campo, balanceo), pero las interacciones siguen respondiendo.
- Skip link, foco visible, `aria-pressed`/`aria-expanded`/`aria-current`, pestañas con flechas, diálogo con trampa de foco y Escape.
- Sin dependencias externas en tiempo de ejecución (las fuentes están autoalojadas).

## Contenido

- Proyectos: textos tomados del brief; los detalles adicionales sólo repiten lo que muestra cada sitio público (consultado en diciembre de 2026).
- Tecnologías: deducidas de los repositorios públicos de [github.com/ZephyrXVex4z](https://github.com/ZephyrXVex4z), sin niveles ni certificaciones.
- No se inventaron datos personales, teléfonos ni redes. ZephyrHub no se incluye.

## Tecnologías del sitio

HTML5 · CSS (custom properties, `color-mix`, `clamp`, 3D transforms) · JavaScript ES modules · Canvas 2D · Web Animations API · Pointer Events · IntersectionObserver / ResizeObserver · DeviceOrientation.
