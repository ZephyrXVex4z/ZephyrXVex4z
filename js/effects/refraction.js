// 3D·03 Refraction lens (ported from Zephyr Blows · js/modules/webgl.js).
// A spherical lens computed in a fragment shader refracts a text texture with
// per-channel IOR (chromatic aberration), Fresnel rim and a specular highlight.
// Follows mouse or finger; drifts on its own when idle (off under reduced motion);
// arrow keys move it when the canvas has focus.
import { addTask } from '../core/loop.js';
import { env, cssVar } from '../core/env.js';

const VERT = 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }';
const FRAG = `precision highp float;
uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uMouse; uniform float uIor; uniform float uCA; uniform float uR; uniform vec2 uTexSize; varying vec2 vUv;
vec2 cover(vec2 uv){ float ar=uRes.x/uRes.y, ta=uTexSize.x/uTexSize.y; vec2 s = ar>ta? vec2(1., ta/ar) : vec2(ar/ta, 1.); return (uv-.5)*s+.5; }
void main(){
  vec2 asp=vec2(uRes.x/uRes.y,1.); vec2 d=(vUv-uMouse)*asp; float r=length(d)/uR; vec3 col;
  if(r<1.){
    float z=sqrt(1.-r*r); vec3 n=normalize(vec3(d/uR, z)); vec3 I=vec3(0.,0.,-1.);
    vec3 tR=refract(I,n,1./uIor), tG=refract(I,n,1./(uIor+uCA*4.)), tB=refract(I,n,1./(uIor+uCA*8.));
    float th=z*uR*.9;
    col.r=texture2D(uTex, cover(vUv+tR.xy*th/asp)).r; col.g=texture2D(uTex, cover(vUv+tG.xy*th/asp)).g; col.b=texture2D(uTex, cover(vUv+tB.xy*th/asp)).b;
    col+=pow(1.-z,3.)*.35; vec3 L=normalize(vec3(-.5,.6,.8)); col+=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),40.)*.9;
    col*=.92+.08*z;
  } else { col=texture2D(uTex, cover(vUv)).rgb*.9; col*=1.-smoothstep(1.25,1.,r)*.35; }
  gl_FragColor=vec4(col,1.);
}`;

function paintTexture(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const ice = cssVar('--ice') || '#a5ecff', lilac = cssVar('--lilac') || '#b9a7ff', dawn = cssVar('--dawn') || '#ffc8a2';
  x.fillStyle = '#080b12'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(214,228,255,.08)'; x.lineWidth = 2;
  for (let i = 0; i <= w; i += 48) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
  for (let j = 0; j <= h; j += 48) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  const g = x.createLinearGradient(w * 0.15, 0, w * 0.85, 0); g.addColorStop(0, ice); g.addColorStop(0.55, lilac); g.addColorStop(1, dawn);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = g; x.font = `800 ${Math.round(h * 0.3)}px "Cabinet Grotesk", system-ui, sans-serif`; x.fillText('ZEPHYR', w / 2, h * 0.36);
  x.fillStyle = '#eef2f8'; x.fillText('BLOWS', w / 2, h * 0.66);
  x.fillStyle = ice; x.font = `500 ${Math.round(h * 0.045)}px "JetBrains Mono", monospace`; x.fillText('refract(I, N, 1.0 / ior)', w / 2, h * 0.88);
  return c;
}

export function refractionLens(canvas, { ior = 1.45, aberration = 0.02, radius = 0.24, status } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.parentElement.classList.add('is-nogl'); if (status) status.textContent = 'WebGL no está disponible en este navegador.'; return null; }

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const u = { tex: U('uTex'), res: U('uRes'), mouse: U('uMouse'), ior: U('uIor'), ca: U('uCA'), r: U('uR'), ts: U('uTexSize') };

  const TW = 1024, TH = 576; const tex = gl.createTexture();
  const build = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintTexture(TW, TH));
  };
  build(); if (document.fonts) document.fonts.ready.then(build);

  const resize = () => {
    const r = canvas.getBoundingClientRect(); const d = env.dpr;
    canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize(); new ResizeObserver(resize).observe(canvas);

  // pointer in UV space (y up), eased; autopilot when idle
  const s = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false, down: false, key: 0 };
  const set = (e) => { const r = canvas.getBoundingClientRect(); s.tx = (e.clientX - r.left) / r.width; s.ty = 1 - (e.clientY - r.top) / r.height; s.active = true; };
  canvas.addEventListener('pointermove', set);
  canvas.addEventListener('pointerdown', (e) => { s.down = true; set(e); });
  const up = (e) => { s.down = false; if (e.pointerType !== 'mouse') s.active = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!s.down) s.active = false; });
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!k) return; e.preventDefault();
    if (!s.key) { s.tx = s.x; s.ty = s.y; }
    s.tx = Math.min(1, Math.max(0, s.tx + k[0] * 0.05)); s.ty = Math.min(1, Math.max(0, s.ty + k[1] * 0.07)); s.key = 3;
  });

  addTask('refraction', (dt, t) => {
    if (s.key > 0) s.key -= dt;
    else if (!s.active) {
      if (env.reduced) { s.tx = 0.5; s.ty = 0.5; }
      else { s.tx = 0.5 + Math.cos(t * 0.5) * 0.3; s.ty = 0.5 + Math.sin(t * 0.8) * 0.22; }
    }
    const k = 1 - Math.pow(1 - 0.12, dt * 60);
    s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.tex, 0);
    gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.mouse, s.x, s.y); gl.uniform2f(u.ts, TW, TH);
    gl.uniform1f(u.ior, ior); gl.uniform1f(u.ca, aberration); gl.uniform1f(u.r, radius);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }, { el: canvas, respectReduced: false });
  return { rebuild: build };
}
