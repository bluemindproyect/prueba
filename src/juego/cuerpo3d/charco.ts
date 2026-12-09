/**
 * EL CHARCO
 * =========
 * Un charco en el piso visto de lado (aplastado): orilla irregular que no es un óvalo, el piso
 * mojado alrededor un poco más oscuro, la orilla más marcada (donde el líquido hace bordito), el
 * centro más claro, los reflejos de la luz y unas gotas sueltas alrededor. La forma sale de la
 * `semilla`: al crecer conserva sus lóbulos, se ve que se extiende y no que cambia.
 * Archivo puro: devuelve SVG en texto.
 */

export type TipoCharco = 'agua' | 'leche' | 'mancha';

const f = (n: number): string => n.toFixed(1);

const COLOR: Record<TipoCharco, { cuerpo: string; op: number; orilla: string; opOrilla: number; halo: number; centro: number }> = {
  // lo de ella: transparente, casi no tiene color; se nota por el brillo y el piso mojado
  agua: { cuerpo: '#bcd9ec', op: 0.36, orilla: '#7fa6c2', opOrilla: 0.55, halo: 0.16, centro: 0.18 },
  // lo de él: blanco espeso, opaco, con bordito
  leche: { cuerpo: '#f7f4ea', op: 0.9, orilla: '#d9d2c0', opOrilla: 0.8, halo: 0.08, centro: 0.4 },
  // lo que se quedó: ya sin brillo, una mancha que se seca
  mancha: { cuerpo: '#efe7dc', op: 0.55, orilla: '#d6cbbb', opOrilla: 0.5, halo: 0.05, centro: 0 },
};

/** Una curva cerrada y suave por los puntos (Catmull-Rom pasada a Bézier). */
function cerrada(p: readonly (readonly [number, number])[]): string {
  const n = p.length;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}

/** La orilla del charco: un óvalo con lóbulos que dependen de la semilla. `k` lo agranda o achica. */
function orilla(cx: number, cy: number, rx: number, ry: number, s: number, k = 1, dx = 0, dy = 0): string {
  const n = 22;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = k * (1 + 0.14 * Math.sin(3 * a + s) + 0.08 * Math.sin(5 * a + 2.3 * s) + 0.05 * Math.sin(8 * a + 4.1 * s));
    pts.push([cx + dx + Math.cos(a) * rx * r, cy + dy + Math.sin(a) * ry * r]);
  }
  return cerrada(pts);
}

/**
 * El charco con centro en (cx, cy) y radio `rx` (el de profundidad es mucho menor: se ve de lado).
 */
export function charcoSvg(cx: number, cy: number, rx: number, tipo: TipoCharco, semilla = 1): string {
  if (rx < 1) return '';
  const c = COLOR[tipo];
  const ry = Math.max(1.2, rx * 0.22);
  const s = semilla * 1.7;
  let svg = '';
  // el piso mojado alrededor, más oscuro
  if (c.halo > 0) svg += `<path d="${orilla(cx, cy, rx, ry, s, 1.16)}" fill="#1a0f14" fill-opacity="${c.halo}"/>`;
  // el cuerpo y su bordito
  svg += `<path d="${orilla(cx, cy, rx, ry, s)}" fill="${c.cuerpo}" fill-opacity="${c.op}" stroke="${c.orilla}" stroke-opacity="${c.opOrilla}" stroke-width="${f(Math.max(0.5, Math.min(1.2, rx * 0.03)))}"/>`;
  // el centro más claro, corrido hacia atrás
  if (c.centro > 0) svg += `<path d="${orilla(cx, cy, rx, ry, s + 0.9, 0.68, -rx * 0.06, -ry * 0.15)}" fill="#ffffff" fill-opacity="${c.centro}"/>`;
  // los reflejos de la luz: una raya larga y otra corta, arriba a la izquierda
  if (tipo !== 'mancha') {
    svg += `<ellipse cx="${f(cx - rx * 0.28)}" cy="${f(cy - ry * 0.38)}" rx="${f(rx * 0.32)}" ry="${f(Math.max(0.4, ry * 0.13))}" fill="#ffffff" fill-opacity="${tipo === 'agua' ? 0.75 : 0.85}"/>`;
    svg += `<ellipse cx="${f(cx + rx * 0.2)}" cy="${f(cy - ry * 0.28)}" rx="${f(rx * 0.1)}" ry="${f(Math.max(0.35, ry * 0.1))}" fill="#ffffff" fill-opacity="0.6"/>`;
    svg += `<ellipse cx="${f(cx + rx * 0.42)}" cy="${f(cy + ry * 0.3)}" rx="${f(rx * 0.06)}" ry="${f(Math.max(0.3, ry * 0.08))}" fill="#ffffff" fill-opacity="0.45"/>`;
  }
  // gotas sueltas alrededor, cada una con su brillito
  const gotas = Math.min(5, 2 + Math.floor(rx / 14));
  for (let j = 0; j < gotas; j++) {
    const a = s + j * 2.05;
    const dist = 1.18 + ((j * 37) % 7) * 0.035;
    const gx = cx + Math.cos(a) * rx * dist, gy = cy + Math.sin(a) * ry * dist;
    const gr = Math.max(0.7, rx * (0.04 + ((j * 13) % 5) * 0.01));
    svg += `<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(gr)}" ry="${f(gr * 0.45)}" fill="${c.cuerpo}" fill-opacity="${Math.min(1, c.op + 0.15)}" stroke="${c.orilla}" stroke-opacity="${c.opOrilla * 0.7}" stroke-width="0.4"/>`;
    if (tipo !== 'mancha') svg += `<ellipse cx="${f(gx - gr * 0.3)}" cy="${f(gy - gr * 0.15)}" rx="${f(gr * 0.35)}" ry="${f(gr * 0.12)}" fill="#ffffff" fill-opacity="0.7"/>`;
  }
  return svg;
}

/** Las ondas donde cae la gota: anillos aplastados (se animan con CSS). */
export function ondaSvg(cx: number, cy: number, rx: number): string {
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(Math.max(0.8, rx * 0.22))}" fill="none" stroke="#ffffff" stroke-width="0.6" stroke-opacity="0.8"/>`;
}
