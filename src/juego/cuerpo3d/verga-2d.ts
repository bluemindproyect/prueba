/**
 * La verga dibujada en 2D, para lo que el cuerpo 3D no alcanza a mostrar de cerca: el lente de rayos X,
 * la parte que entró (vista a través de ella) y la vista de él desde arriba.
 * Tronco que se angosta un poco, venas, glande más ancho con su corona y la abertura, y los huevos.
 * Archivo puro: devuelve SVG en texto.
 */

type P2 = readonly [number, number];

const f = (n: number): string => n.toFixed(1);

/** Mezcla dos colores #rrggbb (t = 0 el primero, 1 el segundo). */
export function mezclar(a: string, b: string, t: number): string {
  const ca = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const cb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + ca.map((x, i) => Math.round(x + (cb[i] - x) * t).toString(16).padStart(2, '0')).join('');
}

/** El color del glande: la piel con más rosa y un poco más oscura. */
export const colorGlande = (piel: string): string => mezclar(piel, '#b8606e', 0.38);

/**
 * De lado, con la raíz en (0, 0) y la punta hacia +x. `grueso` es el diámetro del tronco.
 * Con `huevos` dibuja los huevos colgando bajo la raíz.
 */
export function vergaDeLado(largo: number, grueso: number, piel: string, borde: string, huevos = true): string {
  const r = grueso / 2;
  const cab = Math.min(largo * 0.24, grueso * 1.25); // largo del glande
  const xc = largo - cab; // la corona
  const tronco =
    `M0 ${f(-r)} C${f(largo * 0.3)} ${f(-r * 1.04)} ${f(xc * 0.75)} ${f(-r * 0.96)} ${f(xc)} ${f(-r * 0.9)} ` +
    `L${f(xc)} ${f(r * 0.9)} C${f(xc * 0.75)} ${f(r * 0.96)} ${f(largo * 0.3)} ${f(r * 1.04)} 0 ${f(r)} Z`;
  const glande =
    `M${f(xc - cab * 0.12)} ${f(-r * 1.08)} C${f(xc + cab * 0.55)} ${f(-r * 1.22)} ${f(largo)} ${f(-r * 0.62)} ${f(largo)} 0 ` +
    `C${f(largo)} ${f(r * 0.62)} ${f(xc + cab * 0.55)} ${f(r * 1.22)} ${f(xc - cab * 0.12)} ${f(r * 1.08)} ` +
    `C${f(xc + cab * 0.12)} ${f(r * 0.4)} ${f(xc + cab * 0.12)} ${f(-r * 0.4)} ${f(xc - cab * 0.12)} ${f(-r * 1.08)} Z`;
  const vena = `M${f(largo * 0.08)} ${f(-r * 0.25)} C${f(largo * 0.25)} ${f(-r * 0.7)} ${f(largo * 0.4)} ${f(r * 0.1)} ${f(largo * 0.55)} ${f(-r * 0.45)} S${f(xc * 0.9)} ${f(-r * 0.2)} ${f(xc - 1)} ${f(-r * 0.5)}`;
  const brillo = `M${f(largo * 0.1)} ${f(-r * 0.62)} L${f(xc * 0.85)} ${f(-r * 0.6)}`;
  const glandeColor = colorGlande(piel);
  const bolsa = huevos
    ? `<ellipse cx="${f(-r * 0.2)}" cy="${f(r * 1.7)}" rx="${f(r * 1.25)}" ry="${f(r * 1.05)}" fill="${mezclar(piel, '#7a4a44', 0.18)}" stroke="${borde}" stroke-width="0.8"/>` +
      `<path d="M${f(-r * 0.2)} ${f(r * 0.9)} L${f(-r * 0.2)} ${f(r * 2.5)}" stroke="${borde}" stroke-width="0.6" opacity="0.6"/>`
    : '';
  return (
    bolsa +
    `<path d="${tronco}" fill="${piel}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="${vena}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.35)}" stroke-width="${f(Math.max(0.6, r * 0.16))}" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="${brillo}" stroke="#fff" stroke-opacity="0.35" stroke-width="${f(Math.max(0.6, r * 0.22))}" stroke-linecap="round"/>` +
    `<path d="${glande}" fill="${glandeColor}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="M${f(largo - cab * 0.08)} ${f(-r * 0.22)} Q${f(largo - cab * 0.2)} 0 ${f(largo - cab * 0.08)} ${f(r * 0.22)}" stroke="${mezclar(glandeColor, '#5a2030', 0.5)}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`
  );
}

/**
 * La parte que entró, vista a través de ella (rayos X): solo el contorno brillante y un relleno
 * apenas, de `a` (la entrada) a `b` (la punta). `grueso` es el diámetro en la escena.
 */
export function vergaRayos(a: P2, b: P2, grueso: number): string {
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (largo < 0.5) return '';
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const r = grueso / 2;
  const cab = Math.min(largo * 0.45, grueso * 1.25);
  const xc = largo - cab;
  const forma =
    `M0 ${f(-r * 0.95)} L${f(xc)} ${f(-r * 0.9)} C${f(xc + cab * 0.55)} ${f(-r * 1.22)} ${f(largo)} ${f(-r * 0.62)} ${f(largo)} 0 ` +
    `C${f(largo)} ${f(r * 0.62)} ${f(xc + cab * 0.55)} ${f(r * 1.22)} ${f(xc)} ${f(r * 0.9)} L0 ${f(r * 0.95)}`;
  return (
    `<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(ang)})">` +
    `<path d="${forma}" fill="#7fe3ff" fill-opacity="0.22" stroke="#bff3ff" stroke-width="0.8" stroke-opacity="0.95" stroke-linejoin="round"/>` +
    `<path d="M${f(xc)} ${f(-r * 0.9)} Q${f(xc - cab * 0.15)} 0 ${f(xc)} ${f(r * 0.9)}" fill="none" stroke="#bff3ff" stroke-width="0.6" stroke-opacity="0.8"/>` +
    `</g>`
  );
}

/**
 * Desde los ojos de él: el tronco sale de abajo (`yBase`, fuera del cuadro) y llega a `yPunta`, donde
 * entra en ella. Si casi no ha entrado (`asoma` de 0 a 1) se ve el glande. Con vello en la base.
 */
export function vergaDesdeArriba(cx: number, yBase: number, yPunta: number, ancho: number, piel: string, borde: string, asoma = 0): string {
  const r = ancho / 2;
  const sombra = mezclar(piel, '#5a3a3a', 0.22);
  const tronco =
    `M${f(cx - r * 1.06)} ${f(yBase)} C${f(cx - r * 1.08)} ${f((yBase + yPunta) / 2)} ${f(cx - r * 0.98)} ${f(yPunta + r)} ${f(cx - r * 0.94)} ${f(yPunta)} ` +
    `L${f(cx + r * 0.94)} ${f(yPunta)} C${f(cx + r * 0.98)} ${f(yPunta + r)} ${f(cx + r * 1.08)} ${f((yBase + yPunta) / 2)} ${f(cx + r * 1.06)} ${f(yBase)} Z`;
  const vena = `M${f(cx - r * 0.3)} ${f(yBase)} C${f(cx - r * 0.6)} ${f(yBase - (yBase - yPunta) * 0.3)} ${f(cx + r * 0.1)} ${f(yBase - (yBase - yPunta) * 0.55)} ${f(cx - r * 0.2)} ${f(yPunta + r * 1.2)}`;
  const g = Math.max(0, Math.min(1, asoma));
  const glande = g > 0.02
    ? `<path d="M${f(cx - r * 1.1)} ${f(yPunta + 1)} C${f(cx - r * 1.15)} ${f(yPunta - r * 1.3 * g)} ${f(cx - r * 0.5)} ${f(yPunta - r * 1.9 * g)} ${f(cx)} ${f(yPunta - r * 1.95 * g)} C${f(cx + r * 0.5)} ${f(yPunta - r * 1.9 * g)} ${f(cx + r * 1.15)} ${f(yPunta - r * 1.3 * g)} ${f(cx + r * 1.1)} ${f(yPunta + 1)} Z" fill="${colorGlande(piel)}" stroke="${borde}" stroke-width="1.1"/>`
    : '';
  return (
    `<path d="${tronco}" fill="${piel}" stroke="${borde}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M${f(cx + r * 0.55)} ${f(yBase)} L${f(cx + r * 0.5)} ${f(yPunta + 2)}" stroke="${sombra}" stroke-width="${f(r * 0.5)}" stroke-linecap="round" opacity="0.45"/>` +
    `<path d="M${f(cx - r * 0.55)} ${f(yBase)} L${f(cx - r * 0.5)} ${f(yPunta + 3)}" stroke="#fff" stroke-width="${f(r * 0.25)}" stroke-linecap="round" opacity="0.28"/>` +
    `<path d="${vena}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.35)}" stroke-width="${f(Math.max(1, r * 0.14))}" stroke-linecap="round" opacity="0.75"/>` +
    glande
  );
}

const BLANCO = '#fbfaf3';

/**
 * Lo blanco de otro, embarrado en la verga: de la punta (`punta`) hacia la raíz (`raiz`), y entre más
 * `cuanto` (0 a 1) más largo, más espeso y más opaco. Una capa irregular, grumos, un brillo húmedo,
 * hilos que se estiran entre los grumos y, si ya trae mucho, una gota que cuelga del lado de abajo.
 */
export function embarrado(punta: P2, raiz: P2, grueso: number, cuanto: number): string {
  const c = Math.max(0, Math.min(1, cuanto));
  if (c < 0.01) return '';
  const lx = raiz[0] - punta[0], ly = raiz[1] - punta[1], L = Math.hypot(lx, ly) || 1;
  const dx = lx / L, dy = ly / L, nx = -dy, ny = dx;
  const r = grueso / 2;
  const en = (t: number, o: number): string => `${f(punta[0] + lx * t + nx * o)} ${f(punta[1] + ly * t + ny * o)}`;
  const hasta = 0.18 + 0.8 * c;
  const n = 9;
  const ts = Array.from({ length: n }, (_, i) => (hasta * i) / (n - 1));
  // la orilla de la capa: se sale un poco del tronco y se mete a ratos, como cuando se corre
  const ida = ts.map((t, i) => en(t, r * (0.82 + ((i * 41) % 9) / 40)));
  const vuelta = ts.slice().reverse().map((t, i) => en(t, -r * (0.78 + ((i * 29) % 7) / 34)));
  let s = `<path d="M${ida.join(' L')} L${vuelta.join(' L')}Z" fill="${BLANCO}" fill-opacity="${f(0.32 + 0.55 * c)}" stroke="#ffffff" stroke-opacity="${f(0.5 + 0.4 * c)}" stroke-width="0.8" stroke-linejoin="round"/>`;
  // grumos: unos sobre el tronco y otros en la orilla
  const grumos: readonly (readonly [number, number, number])[] = [
    [0.08, 0.2, 1.3], [0.2, -0.55, 1], [0.3, 0.6, 1.2], [0.42, -0.1, 0.9], [0.5, 0.45, 1.1], [0.62, -0.6, 1], [0.74, 0.25, 0.9], [0.86, -0.35, 1.1],
  ];
  s += grumos
    .filter(([t]) => t <= hasta)
    .map(([t, o, g]) => {
      const p = en(t, r * o).split(' ');
      const rr = r * 0.32 * g * (0.8 + c * 0.6);
      return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${f(rr)}" ry="${f(rr * 0.72)}" fill="#ffffff" fill-opacity="${f(0.7 + 0.3 * c)}" stroke="#e9e6da" stroke-width="0.4"/>`;
    })
    .join('');
  // el brillo húmedo por encima y los hilos entre grumos
  s += `<path d="M${en(0.04, r * 0.42)} L${en(hasta * 0.95, r * 0.5)}" fill="none" stroke="#ffffff" stroke-opacity="${f(0.45 + 0.5 * c)}" stroke-width="${f(Math.max(0.6, r * 0.2))}" stroke-linecap="round"/>`;
  if (c > 0.3) s += `<path d="M${en(0.22, -r * 0.5)} Q${en(0.3, -r * 1.25)} ${en(0.4, -r * 0.4)}" fill="none" stroke="${BLANCO}" stroke-opacity="${f(0.4 + 0.4 * c)}" stroke-width="0.6"/>`;
  // la gota que cuelga del lado de abajo, donde acaba lo blanco
  if (c > 0.4) {
    const sale = en(hasta * 0.8, -r * 0.9).split(' ').map(Number);
    const cae = 2 + 6 * c;
    s += `<path d="M${f(sale[0])} ${f(sale[1])} q${f(-nx * 1.2)} ${f(cae * 0.6)} ${f(-nx * 0.6)} ${f(cae)}" fill="none" stroke="${BLANCO}" stroke-width="${f(0.8 + 0.6 * c)}" stroke-linecap="round"/>` +
      `<ellipse cx="${f(sale[0] - nx * 0.6)}" cy="${f(sale[1] + cae + 0.8)}" rx="${f(0.9 + 0.6 * c)}" ry="${f(1.2 + 0.8 * c)}" fill="${BLANCO}"/>`;
  }
  return s;
}

/**
 * Lo blanco de otro que sigue adentro de ella (por rayos X): un charco espeso al fondo, grumos y
 * gotas en las paredes. `cuanto` 0 a 1; centrado en (x, y), alargado en x.
 */
export function lecheDeOtro(x: number, y: number, ancho: number, alto: number, cuanto: number): string {
  const c = Math.max(0, Math.min(1, cuanto));
  if (c < 0.01) return '';
  const w = ancho * (0.45 + 0.55 * c), h = alto * (0.55 + 0.45 * c);
  const bordes = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const k = 0.85 + (((i * 47) % 9) / 9) * 0.3;
    return `${f(x + Math.cos(a) * w * k)} ${f(y + Math.sin(a) * h * k)}`;
  });
  let s = `<path d="M${bordes.join(' L')}Z" fill="${BLANCO}" fill-opacity="${f(0.75 + 0.2 * c)}" stroke="#ffffff" stroke-width="0.7" stroke-linejoin="round"/>`;
  s += [[-0.35, -0.25, 0.32], [0.3, 0.2, 0.26], [0.05, -0.05, 0.22]]
    .map(([ox, oy, g]) => `<ellipse cx="${f(x + ox * w)}" cy="${f(y + oy * h)}" rx="${f(w * g)}" ry="${f(h * g * 0.8)}" fill="#ffffff" stroke="#e6e2d4" stroke-width="0.4"/>`)
    .join('');
  return s;
}
