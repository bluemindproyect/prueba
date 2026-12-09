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
