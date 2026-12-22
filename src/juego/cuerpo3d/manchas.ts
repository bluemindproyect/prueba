import type { Articulacion } from './cuerpo-3d';

/**
 * MANCHAS DE LA CORRIDA
 * =====================
 * Lo que él deja sobre ella al terminar. Se dibuja en el mismo marco que `dibujarCuerpo3D`
 * (x = 120 al centro, piso en y = 438), usando dónde caen sus articulaciones con la misma cámara
 * (`articulaciones3D`), así que va pegado al cuerpo en cualquier pose o ángulo.
 *
 * Cada chorro cae sobre una superficie redonda (la cara, cada teta, cada nalga o el torso), así que
 * se curva con ella y se ve más delgado donde la superficie da la vuelta. Luego escurre hacia abajo
 * (abajo de la pantalla) siguiendo el contorno: en la cara baja rodeando hasta la barbilla y, cuando
 * se sale de la superficie, sigue cayendo derecho hasta colgar en gota.
 */

export type DondeManchas = 'cara' | 'espalda' | 'pecho';

type P = [number, number];
const mezcla = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f = (n: number): string => n.toFixed(1);
const rad = (g: number): number => (g * Math.PI) / 180;

/** Una superficie redonda del cuerpo: centro, radios y hacia dónde va "abajo del cuerpo". */
interface Superficie {
  c: P;
  rx: number;
  ry: number;
  /** a lo largo del cuerpo (de la cabeza a la pelvis) y de lado */
  largo: P;
  lado: P;
}

/** Un chorro: dónde pega (en grados sobre la superficie), hacia dónde corre, qué tanto y cuánto escurre. */
interface Chorro {
  en: 'cara' | 'tetaI' | 'tetaD' | 'torso' | 'nalgaI' | 'nalgaD';
  th: number;
  ph: number;
  /** dirección sobre la superficie: 0 de lado, 90 hacia abajo del cuerpo */
  al: number;
  largo: number;
  ancho: number;
  corre: number;
}

const CHORROS: Record<DondeManchas, Chorro[]> = {
  cara: [
    { en: 'cara', th: -55, ph: -30, al: 14, largo: 40, ancho: 3.0, corre: 14 },
    { en: 'cara', th: -10, ph: -12, al: 58, largo: 30, ancho: 2.7, corre: 16 },
    { en: 'cara', th: 48, ph: -4, al: 160, largo: 22, ancho: 2.3, corre: 22 },
    { en: 'torso', th: -12, ph: -62, al: 12, largo: 14, ancho: 2.0, corre: 14 },
  ],
  pecho: [
    { en: 'tetaI', th: -22, ph: -42, al: 22, largo: 18, ancho: 2.8, corre: 14 },
    { en: 'tetaD', th: -30, ph: -22, al: 8, largo: 20, ancho: 3.0, corre: 16 },
    { en: 'torso', th: -14, ph: -34, al: 62, largo: 22, ancho: 2.6, corre: 18 },
    { en: 'torso', th: 10, ph: 8, al: 160, largo: 16, ancho: 2.2, corre: 14 },
  ],
  espalda: [
    { en: 'torso', th: -26, ph: -18, al: 10, largo: 26, ancho: 2.8, corre: 16 },
    { en: 'torso', th: 14, ph: 14, al: 170, largo: 22, ancho: 2.6, corre: 18 },
    { en: 'nalgaI', th: 22, ph: -42, al: 70, largo: 16, ancho: 2.6, corre: 16 },
    { en: 'nalgaD', th: -30, ph: -30, al: 40, largo: 18, ancho: 2.6, corre: 18 },
  ],
};

/** Los que se suman cuando él termina fuerte. */
const EXTRA: Record<DondeManchas, Chorro[]> = {
  cara: [{ en: 'cara', th: -18, ph: 32, al: 28, largo: 14, ancho: 2.0, corre: 20 }],
  pecho: [{ en: 'torso', th: 26, ph: -50, al: 120, largo: 12, ancho: 2.0, corre: 10 }],
  espalda: [{ en: 'torso', th: -6, ph: 42, al: 30, largo: 18, ancho: 2.4, corre: 12 }],
};

function superficies(q: Record<Articulacion, P>): Record<Chorro['en'], Superficie> {
  const d = Math.hypot(q.pecho[0] - q.cabeza[0], q.pecho[1] - q.cabeza[1]) || 1;
  const largo: P = [(q.pecho[0] - q.cabeza[0]) / d, (q.pecho[1] - q.cabeza[1]) / d];
  const lado: P = [largo[1], -largo[0]];
  const s = Math.max(0.4, Math.hypot(q.hombroD[0] - q.hombroI[0], q.hombroD[1] - q.hombroI[1]) / 52);
  const baja = (p: P, n: number): P => [p[0] + largo[0] * n * s, p[1] + largo[1] * n * s];
  const sup = (c: P, rx: number, ry: number): Superficie => ({ c, rx, ry, largo, lado });
  const torsoLargo = Math.hypot(q.pelvis[0] - q.pecho[0], q.pelvis[1] - q.pecho[1]);
  return {
    cara: sup(mezcla(q.cabeza, q.pecho, 0.2), d * 0.28, d * 0.33),
    tetaI: sup(baja(mezcla(q.pecho, q.hombroI, 0.5), 9), 10.4 * s, 10.4 * s),
    tetaD: sup(baja(mezcla(q.pecho, q.hombroD, 0.5), 9), 10.4 * s, 10.4 * s),
    torso: sup(mezcla(q.pecho, q.pelvis, 0.4), 28 * s, Math.max(20, torsoLargo * 0.75)),
    nalgaI: sup(baja(mezcla(q.pelvis, q.caderaI, 0.75), 2), 14 * s, 14 * s),
    nalgaD: sup(baja(mezcla(q.pelvis, q.caderaD, 0.75), 2), 14 * s, 14 * s),
  };
}

type Punto = { x: number; y: number; w: number };
type V3 = [number, number, number];

/** Dibuja una tira de ancho variable: sombra, orilla mojada, cuerpo, centro espeso y brillo cortado. */
function tira(pts: Punto[], largoBrillo: number, seguido = false): string {
  if (pts.length < 2) return '';
  const lados = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
    return { nx: -ty / tl, ny: tx / tl };
  });
  const forma = (k: number, dy = 0): string => {
    const ida = pts.map((p, i) => `${f(p.x + lados[i].nx * p.w * k)} ${f(p.y + lados[i].ny * p.w * k + dy)}`);
    const vuelta = pts.map((p, i) => `${f(p.x - lados[i].nx * p.w * k)} ${f(p.y - lados[i].ny * p.w * k + dy)}`).reverse();
    return `M${ida.join(' L')} L${vuelta.join(' L')}Z`;
  };
  const luz = pts
    .slice(1, -2)
    .map((p, i) => `${f(p.x + lados[i + 1].nx * p.w * 0.2 - 0.15)} ${f(p.y + lados[i + 1].ny * p.w * 0.2 - 0.2)}`)
    .join(' L');
  const anchoLuz = Math.max(0.3, Math.max(...pts.map((p) => p.w)) * 0.12);
  return (
    `<path d="${forma(0.5, 0.45)}" fill="#a88f78" fill-opacity="0.13"/>` + // sombra por el grosor
    `<path d="${forma(0.62)}" fill="#f1ece1" fill-opacity="0.3"/>` + // orilla mojada, casi transparente
    `<path d="${forma(0.46)}" fill="#efe9dc" fill-opacity="0.62"/>` + // el cuerpo
    `<path d="${forma(0.26)}" fill="#f8f5ee" fill-opacity="0.78"/>` + // lo espeso del centro
    (luz ? `<path d="M${luz}" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="${f(anchoLuz)}" stroke-linecap="round"${seguido ? '' : ` stroke-dasharray="${f(largoBrillo * 0.18)} ${f(largoBrillo * 0.07)} ${f(largoBrillo * 0.09)} ${f(largoBrillo * 0.1)}"`}/>` : '')
  );
}

/** La gota que cuelga al final de lo que escurre. */
function gota(x: number, y: number, r: number): string {
  return (
    `<ellipse cx="${f(x)}" cy="${f(y + r * 0.6)}" rx="${f(r * 0.85)}" ry="${f(r * 1.1)}" fill="#f6f2ea" fill-opacity="0.75"/>` +
    `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y + r * 0.25)}" rx="${f(r * 0.25)}" ry="${f(r * 0.3)}" fill="#fff" fill-opacity="0.85"/>`
  );
}

/** `cuanto` de 0 a 1: van apareciendo mientras se viene y luego se quedan (y escurren). */
/** `fuerza` (0.5 a 1.6) sale de la intensidad: más grande y más manchas. */
export function manchasSvg(q: Record<Articulacion, P>, donde: DondeManchas, cuanto = 1, fuerza = 1): string {
  const k = Math.max(0, Math.min(1, cuanto));
  if (k <= 0) return '';
  const S = superficies(q);
  const lista = [...CHORROS[donde], ...(fuerza > 1.15 ? EXTRA[donde] : [])];
  const n = Math.max(1, Math.ceil(lista.length * k));
  const fz = Math.max(0.5, Math.min(1.6, fuerza));
  const esc = (0.55 + 0.45 * k) * fz;
  // escurre después de caer: crece con `cuanto`
  const escurre = Math.max(0, Math.min(1, (k - 0.25) / 0.75));
  // azar fijo: el mismo dibujo en cada cuadro
  let semilla = 11;
  const azar = (): number => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };

  let out = '';
  for (const c of lista.slice(0, n)) {
    const sup = S[c.en];
    const R = (sup.rx + sup.ry) / 2;
    // la superficie como esfera: X de lado, Y a lo largo del cuerpo, Z hacia la cámara
    const pantalla = (v: V3): Punto & { mira: number } => ({
      x: sup.c[0] + sup.lado[0] * sup.rx * v[0] + sup.largo[0] * sup.ry * v[1],
      y: sup.c[1] + sup.lado[1] * sup.rx * v[0] + sup.largo[1] * sup.ry * v[1],
      w: 0,
      mira: v[2],
    });
    const fase1 = azar() * 6.3, fase2 = azar() * 6.3;
    // 1) donde pegó: sigue un círculo máximo de la esfera, así que se curva con ella
    const th = rad(c.th), ph = rad(c.ph), al = rad(c.al);
    const P0: V3 = [Math.cos(ph) * Math.sin(th), Math.sin(ph), Math.cos(ph) * Math.cos(th)];
    const este: V3 = [Math.cos(th), 0, -Math.sin(th)];
    const abajo: V3 = [-Math.sin(ph) * Math.sin(th), Math.cos(ph), -Math.sin(ph) * Math.cos(th)];
    const d: V3 = [0, 1, 2].map((i) => Math.cos(al) * este[i] + Math.sin(al) * abajo[i]) as V3;
    const largo = c.largo * esc;
    const paso = 0.8, N = Math.max(6, Math.round(largo / paso));
    const pts: Punto[] = [], vs: V3[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N, a = (t * largo) / R;
      const v: V3 = [0, 1, 2].map((i) => P0[i] * Math.cos(a) + d[i] * Math.sin(a)) as V3;
      if (v[2] < 0.05) break; // dio la vuelta: ya no se ve
      const p = pantalla(v);
      const grumo = 1 + 0.28 * Math.sin(t * 9 + fase1) + 0.16 * Math.sin(t * 17 + fase2);
      const w = c.ancho * esc * (1.15 - 0.7 * t) * Math.sin(Math.PI * (0.05 + 0.9 * t)) ** 0.6 * grumo * (0.35 + 0.65 * p.mira);
      pts.push({ x: p.x, y: p.y, w: Math.max(0.2, w) });
      vs.push(v);
    }
    if (pts.length < 3) continue;
    out += tira(pts, largo);

    // 2) escurre desde lo más bajo de la mancha: baja por la superficie rodeando su forma
    const corre = c.corre * 0.8 * fz * escurre * (0.75 + 0.5 * azar());
    if (corre < 1.5) continue;
    let i0 = Math.floor(pts.length * 0.2);
    for (let j = i0; j < pts.length - 1; j++) if (pts[j].y > pts[i0].y) i0 = j;
    let v = vs[i0];
    let x = pts[i0].x, y = pts[i0].y;
    const wMax = Math.max(...pts.map((q) => q.w));
    const w0 = Math.max(1.3, wMax * 0.75);
    // "abajo de la pantalla" visto en la esfera
    const gl = sup.lado[1] / sup.rx, ga = sup.largo[1] / sup.ry, gn = Math.hypot(gl, ga) || 1;
    const g: V3 = [gl / gn, ga / gn, 0];
    const run: Punto[] = [{ x, y, w: w0 }];
    let hecho = 0, fuera = false;
    while (hecho < corre) {
      const t = hecho / corre;
      // se adelgaza al bajar y se vuelve a engordar al final, donde se junta para la gota
      const w = Math.max(0.9, w0 * (1 - 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (1 + 0.12 * Math.sin(hecho * 0.9 + fase1)));
      if (!fuera) {
        // la gravedad sobre la superficie: la parte que no empuja contra ella
        const gp = g[0] * v[0] + g[1] * v[1] + g[2] * v[2];
        const tg: V3 = [g[0] - gp * v[0], g[1] - gp * v[1], g[2] - gp * v[2]];
        const tl = Math.hypot(...tg);
        if (tl < 0.05) fuera = true;
        else {
          const nv: V3 = [0, 1, 2].map((i) => v[i] + (tg[i] / tl) * (paso / R)) as V3;
          const nl = Math.hypot(...nv);
          v = nv.map((u) => u / nl) as V3;
          // llegó a la orilla (la barbilla, abajo de la teta): de ahí cae derecho
          if (v[2] < 0.12) fuera = true;
          else {
            const p = pantalla(v);
            x = p.x;
            y = p.y;
          }
        }
      }
      if (fuera) {
        x += Math.sin(hecho * 0.7 + fase2) * 0.06;
        y += paso;
      }
      run.push({ x, y, w });
      hecho += paso;
    }
    out += tira(run, corre, true) + gota(x, y, Math.max(1.3, w0 * 0.85));
  }
  return `<g class="manchas">${out}</g>`;
}
