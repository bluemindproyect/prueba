// Genera hoja-personaje.html: 20 fotogramas del personaje en SVG, con un solo esqueleto hecho de figuras.
// Geometría fija (sin azar). Uso: node hoja-personaje.mjs
import fs from 'node:fs';
const D = Math.PI / 180, f = (n) => (Math.round(n * 10) / 10).toString();
const C = { piel: '#F6D5BE', sombra: '#E8B49B', rosa: '#E39A8E', borde: '#B9765F', labio: '#C9737A', dentro: '#A85B66' };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const casco = (p) => { // envolvente convexa
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = [];
  for (const q of p) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }
  const t = h.length + 1;
  for (const q of p.reverse()) { while (h.length >= t && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }
  h.pop(); return h;
};
const dPath = (h, dx = 0, dy = 0) => 'M' + h.map((q) => f(q[0] + dx) + ' ' + f(q[1] + dy)).join('L') + 'Z';

const POSES = {
  cuatro: { u: 92, uh: 40, a: [-4, 86, 88], l: [4, -89, -92] },
  rodillas: { u: 4, uh: 0, a: [4, 10, 14], l: [2, -90, -92] },
};
function cuerpo(pose, yaw, pitch, n, id) {
  const { u, uh, a, l } = POSES[pose];
  const s = [0, -Math.cos(u * D), Math.sin(u * D)], nf = [0, Math.sin(u * D), Math.cos(u * D)];
  const P = (t, lat, fr) => add(add(mul(s, t), [lat, 0, 0]), mul(nf, fr));
  const dir = (g) => [0, Math.cos(g * D), Math.sin(g * D)];
  const formas = []; // { pts3?, esf?, sombra, tras[] }
  const anillo = ([t, hw, hd, fo]) => Array.from({ length: 16 }, (_, k) => P(t, hw * Math.cos(k * 22.5 * D), fo + hd * Math.sin(k * 22.5 * D)));
  const SEC = [[-23, 9, 8, 0], [-11, 25, 13, 0], [0, 28, 14.5, -1], [18, 23, 12, 0], [35, 17, 10.5, 0], [55, 21, 12, 0], [73, 25, 13, 0], [95, 27, 11.5, 0], [106, 25, 10, 0], [112, 13, 8, 0]];
  SEC.slice(1).forEach((x, i) => formas.push({ pts3: [...anillo(SEC[i]), ...anillo(x)] }));
  const elips = (c, ex, ey, ez) => { const o = []; for (let i = 1; i < 6; i++) for (let j = 0; j < 10; j++) { const la = (i / 6 - 0.5) * Math.PI, lo = j * 36 * D; o.push(add(c, add(add(mul(ex, Math.cos(la) * Math.cos(lo)), mul(ey, Math.sin(la))), mul(ez, Math.cos(la) * Math.sin(lo))))); } o.push(add(c, ey), add(c, mul(ey, -1))); return o; };
  for (const sd of [-1, 1]) {
    formas.push({ pts3: elips(P(-5, sd * 11.5, -10), [13.5, 0, 0], mul(s, 16), mul(nf, 11.5)), sombra: 1, nalga: P(-6, sd * 11.5, -10) });
    formas.push({ pts3: elips(P(72, sd * 11.5, 11), [10, 0, 0], mul(s, 11), mul(nf, 9)), sombra: 1 });
    const S = P(104, sd * 27, 0), E = add(add(S, mul(dir(a[0]), 72)), [sd * 2, 0, 0]), W = add(E, mul(dir(a[1]), 68)), Hd = add(W, mul(dir(a[2]), 15));
    formas.push({ esf: [[S, 7], [E, 5.5]], sombra: 1 }, { esf: [[E, 5.5], [W, 4]], sombra: 1 }, { esf: [[W, 4.2], [Hd, 3.2]] });
    const J = P(-7, sd * 14.5, 0), K = add(J, mul(dir(l[0]), 78)), M = add(K, mul(dir(l[1]), 22)), A = add(K, mul(dir(l[1]), 70)), T = add(A, mul(dir(l[2]), 20));
    formas.push({ esf: [[J, 13], [K, 9]], sombra: 1, rodilla: pose === 'rodillas' ? add(K, [0, -3, 7]) : null }, { esf: [[K, 9], [M, 10]], sombra: 1 }, { esf: [[M, 10], [A, 6]] }, { esf: [[A, 6], [T, 4]] });
  }
  const hs = [0, -Math.cos(uh * D), Math.sin(uh * D)], hn = [0, Math.sin(uh * D), Math.cos(uh * D)], cu = P(108, 0, 0), cf = add(cu, mul(hs, 16));
  formas.push({ esf: [[cu, 7], [cf, 6.5]] }, { pts3: elips(add(cf, mul(hs, 22)), [17, 0, 0], mul(hs, 22), mul(hn, 19)), sombra: 1 });

  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D);
  const cam = (p) => { const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy; return [x, p[1] * cp - z * sp, p[1] * sp + z * cp]; };
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const F of formas) {
    F.c = F.pts3 ? F.pts3.map(cam) : F.esf.map(([c]) => cam(c));
    F.z = F.c.reduce((q, v) => q + v[2], 0) / F.c.length;
    F.c.forEach((v, i) => { const r = F.esf ? F.esf[i][1] : 0; x0 = Math.min(x0, v[0] - r); x1 = Math.max(x1, v[0] + r); y0 = Math.min(y0, v[1] - r); y1 = Math.max(y1, v[1] + r); });
  }
  const k = Math.min(1, 164 / (x1 - x0), 340 / (y1 - y0)), scr = (v) => [90 + (v[0] - (x0 + x1) / 2) * k, 380 + (v[1] - y1) * k];
  const S2 = (p) => scr(cam(p));
  for (const F of formas) {
    const pts = F.pts3 ? F.c.map(scr) : F.c.flatMap((v, i) => { const [x, y] = scr(v), r = F.esf[i][1] * k; return Array.from({ length: 14 }, (_, j) => [x + r * Math.cos(j * 25.7 * D), y + r * Math.sin(j * 25.7 * D)]); });
    F.h = casco(pts);
  }
  formas.sort((p, q) => p.z - q.z);
  const todo = formas.map((F) => dPath(F.h)).join('');
  const mira = (v) => { const q = cam(v), m = Math.hypot(...v); return q[2] / m; };
  const rosa = (p, rx, ry) => { const [x, y] = S2(p); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * k)}" ry="${f(ry * k)}" fill="${C.rosa}" opacity="0.3"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx * k * 0.6)}" ry="${f(ry * k * 0.6)}" fill="${C.rosa}" opacity="0.4"/>`; };
  let dentro = '';
  const veNalga = mira(add(mul(nf, -1), mul(s, -1))) > 0.15, veFrente = mira(nf) > 0.3;
  for (const F of formas) {
    if (F.sombra) dentro += `<path d="${dPath(F.h, 1.6 * k, 2.8 * k)}" fill="${C.sombra}"/>`;
    dentro += `<path d="${dPath(F.h)}" fill="${C.piel}"/>`;
    if (F.nalga && veNalga) dentro += rosa(F.nalga, 8, 9);
    if (F.rodilla && mira([0, 0, 1]) > 0.3) dentro += rosa(F.rodilla, 5, 5);
  }
  let encima = '';
  if (veFrente) dentro += rosa(P(-13, 0, 13), 9, 8);
  if (mira(add(nf, mul(s, -1))) > 0.3) {
    const A = S2(P(-15, 0, 11)), B = S2(P(-24, 0, -4)), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, L = Math.max(3.5 * k, Math.hypot(B[0] - A[0], B[1] - A[1]) / 2), g = Math.atan2(B[1] - A[1], B[0] - A[0]) / D - 90;
    dentro += `<g transform="rotate(${f(g)} ${f(mx)} ${f(my)})"><ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(4.4 * k)}" ry="${f(L * 1.15)}" fill="${C.rosa}"/><ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(2.4 * k)}" ry="${f(L)}" fill="${C.labio}"/><ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(0.8 * k)}" ry="${f(L * 0.7)}" fill="${C.dentro}"/><ellipse cx="${f(mx - 1.7 * k)}" cy="${f(my - L * 0.3)}" rx="${f(0.6 * k)}" ry="${f(1.5 * k)}" fill="#FFFFFF" opacity="0.55" transform="rotate(30 ${f(mx - 1.7 * k)} ${f(my - L * 0.3)})"/><ellipse cx="${f(mx + 1.7 * k)}" cy="${f(my - L * 0.3)}" rx="${f(0.6 * k)}" ry="${f(1.5 * k)}" fill="#FFFFFF" opacity="0.55" transform="rotate(-30 ${f(mx + 1.7 * k)} ${f(my - L * 0.3)})"/></g>`;
    const bx = A[1] > B[1] ? A[0] : B[0], by = Math.max(A[1], B[1]);
    encima = fluido(bx, by, n, 1);
  }
  return `<clipPath id="c${id}"><path d="${todo}"/></clipPath><ellipse cx="90" cy="380" rx="40" ry="6" fill="#000000" opacity="0.06"/>` +
    `<path d="${todo}" fill="${C.piel}" stroke="${C.borde}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` +
    `<g clip-path="url(#c${id})">${dentro}</g>${encima}`;
}
// Hilos de fluido (2 a 4) con la punta afinada, y gotas de 2 x 3 con su brillo.
function fluido(x, y, n, k) {
  let o = ''; const cuantos = 2 + (n % 3);
  for (let i = 0; i < cuantos; i++) {
    const w = (0.4 + 0.2 * ((n + i) % 3)) * k, lg = (12 + 7 * ((n * 3 + i * 5) % 4)) * k, xx = x + (i - (cuantos - 1) / 2) * 2.4 * k, c = ((n + i) % 2 ? 1 : -1) * 1.5 * k;
    o += `<path d="M${f(xx - w)} ${f(y)}Q${f(xx - w * 0.4 + c)} ${f(y + lg * 0.6)} ${f(xx + c * 0.4)} ${f(y + lg)}Q${f(xx + w * 0.4 + c)} ${f(y + lg * 0.6)} ${f(xx + w)} ${f(y)}Z" fill="#FFFFFF" stroke="${C.sombra}" stroke-width="0.4"/>`;
    const gy = y + lg + (5 + 4 * ((n + i) % 3)) * k, gx = xx + c * 0.4;
    o += `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(1 * k)}" ry="${f(1.5 * k)}" fill="#FFFFFF" stroke="${C.sombra}" stroke-width="0.4"/><ellipse cx="${f(gx - 0.3 * k)}" cy="${f(gy - 0.4 * k)}" rx="${f(0.5 * k)}" ry="${f(0.75 * k)}" fill="#FFFFFF" opacity="0.55"/>`;
  }
  return o;
}
const lente = (cx, cy, w, h) => `M${f(cx)} ${f(cy - h / 2)}Q${f(cx + w)} ${f(cy)} ${f(cx)} ${f(cy + h / 2)}Q${f(cx - w)} ${f(cy)} ${f(cx)} ${f(cy - h / 2)}Z`;
// La vulva de cerca: abre de 0 (cerrada) a 1 (abierta). S es el tamaño.
function vulva(cx, cy, S, abre, n) {
  const br = (x, y, g) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2.2 * S)}" ry="${f(6 * S)}" fill="#FFFFFF" opacity="0.55" transform="rotate(${g} ${f(x)} ${f(y)})"/>`;
  const wl = (9 + 15 * abre) * S;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${f(34 * S)}" ry="${f(52 * S)}" fill="${C.rosa}" opacity="0.3"/><ellipse cx="${cx}" cy="${f(cy + 4 * S)}" rx="${f(22 * S)}" ry="${f(40 * S)}" fill="${C.rosa}" opacity="0.4"/>` +
    `<path d="${lente(cx, cy, (20 + 12 * abre) * S, 78 * S)}" fill="${C.rosa}"/>` +
    `<path d="${lente(cx, cy + 3 * S, wl, 60 * S)}" fill="${C.labio}"/>` +
    (abre > 0 ? `<path d="${lente(cx, cy + 6 * S, (2 + 13 * abre) * S, 44 * S)}" fill="${C.dentro}"/>` + (abre > 0.6 ? `<ellipse cx="${cx}" cy="${f(cy + 12 * S)}" rx="${f(4.5 * S)}" ry="${f(8 * S)}" fill="${C.labio}"/><ellipse cx="${cx}" cy="${f(cy + 12 * S)}" rx="${f(2.2 * S)}" ry="${f(5 * S)}" fill="${C.dentro}"/>` : '') : `<path d="${lente(cx, cy + 3 * S, 1.4 * S, 50 * S)}" fill="${C.dentro}"/>`) +
    `<path d="M${f(cx)} ${f(cy - 40 * S)}Q${f(cx + 9 * S)} ${f(cy - 30 * S)} ${f(cx + 5 * S)} ${f(cy - 19 * S)}Q${f(cx)} ${f(cy - 14 * S)} ${f(cx - 5 * S)} ${f(cy - 19 * S)}Q${f(cx - 9 * S)} ${f(cy - 30 * S)} ${f(cx)} ${f(cy - 40 * S)}Z" fill="${C.labio}"/>` +
    `<ellipse cx="${cx}" cy="${f(cy - 21 * S)}" rx="${f(3.2 * S)}" ry="${f(3.8 * S)}" fill="${C.rosa}"/><ellipse cx="${f(cx - S)}" cy="${f(cy - 22 * S)}" rx="${f(1 * S)}" ry="${f(1.5 * S)}" fill="#FFFFFF" opacity="0.55"/>` +
    br(cx - wl * 0.45 - 3 * S, cy - 4 * S, 30) + br(cx + wl * 0.45 + 3 * S, cy - 4 * S, -30) + fluido(cx, cy + 32 * S, n, 2.2 * S);
}
function macro(tipo, n, id) {
  const perfil = tipo === 'perfil';
  const base = perfil
    ? 'M52 70C98 78 124 120 124 168C124 196 118 214 104 232C98 246 100 290 102 336L48 336Z'
    : 'M34 96Q90 78 146 96C156 170 152 250 128 336L100 336Q96 290 90 268Q84 290 80 336L52 336C28 250 24 170 34 96Z';
  let d = '';
  if (perfil) d = `<path d="M124 168C124 196 118 214 104 232L96 240C104 210 106 190 100 160Z" fill="${C.sombra}"/><ellipse cx="112" cy="200" rx="16" ry="30" fill="${C.rosa}" opacity="0.3"/><ellipse cx="113" cy="208" rx="9" ry="20" fill="${C.rosa}" opacity="0.4"/><ellipse cx="112" cy="214" rx="6" ry="17" fill="${C.labio}" transform="rotate(24 112 214)"/><ellipse cx="111" cy="216" rx="2" ry="11" fill="${C.dentro}" transform="rotate(24 111 216)"/><ellipse cx="118" cy="199" rx="3" ry="3.4" fill="${C.rosa}"/><ellipse cx="115" cy="208" rx="1.6" ry="4.4" fill="#FFFFFF" opacity="0.55" transform="rotate(30 115 208)"/>` + fluido(104, 230, n, 2);
  else {
    d = `<path d="M34 150Q70 190 84 222L78 228Q60 196 32 170Z" fill="${C.sombra}"/><path d="M146 150Q110 190 96 222L102 228Q120 196 148 170Z" fill="${C.sombra}"/>`;
    d += tipo === 'clitoris' ? vulva(90, 262, 2.6, 0.45, n) : vulva(90, 214, 1, tipo, n);
  }
  return `<clipPath id="c${id}"><path d="${base}"/></clipPath><path d="${base}" fill="${C.piel}" stroke="${C.borde}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><g clip-path="url(#c${id})">${d}</g>`;
}
const HOJA = [
  ['cuatro', 180, 0], ['cuatro', 150, 0], ['cuatro', 210, 0], ['cuatro', 180, -24], ['cuatro', 180, 26],
  ['cuatro', 90, 0], ['cuatro', -90, 0], ['cuatro', 0, 0], ['cuatro', 38, -16], ['cuatro', 38, 24],
  ['rodillas', 180, 0], ['rodillas', 140, 0], ['rodillas', 90, 0], ['rodillas', 0, 0], ['rodillas', 0, 28],
  ['m', 0], ['m', 0.45], ['m', 1], ['m', 'perfil'], ['m', 'clitoris'],
];
const celdas = HOJA.map((c, i) => `<g id="frame-${i + 1}" transform="translate(${(i % 5) * 180} ${Math.floor(i / 5) * 400})">${c[0] === 'm' ? macro(c[1], i, i) : cuerpo(c[0], c[1], c[2], i, i)}</g>`).join('\n');
fs.writeFileSync(new URL('./hoja-personaje.html', import.meta.url), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hoja de personaje</title>
<style>html,body{margin:0;background:#FFFFFF}svg{display:block;width:100%;height:auto;max-width:900px;margin:0 auto}</style></head>
<body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600"><rect width="900" height="1600" fill="#FFFFFF"/>
${celdas}
</svg></body></html>
`);
