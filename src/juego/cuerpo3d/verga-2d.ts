/**
 * La verga dibujada en 2D, para lo que el cuerpo 3D no alcanza a mostrar de cerca: el lente de rayos X,
 * la parte que entró (vista a través de ella) y la vista de él desde arriba.
 * Curvada, con la raíz ancha, el tronco abultado, venas, el glande en casco con su corona inclinada,
 * el frenillo y la abertura, y los huevos.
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

/** El color del glande: la piel con rosa claro. */
export const colorGlande = (piel: string): string => mezclar(piel, '#f0919d', 0.46);

type Mapa = (x: number, y: number) => [number, number];
const sinMover: Mapa = (x, y) => [x, y];

/**
 * Los trazos de la verga de lado (ver `vergaDeLado`), sin colores. `mapa` lleva cada punto a otro
 * marco: así el mismo dibujo sirve suelto (raíz en 0,0) o ya puesto en el cuerpo de él.
 */
function trazosVerga(largo: number, grueso: number, prepucio: number, curva: number, mapa: Mapa = sinMover) {
  const r = grueso / 2;
  const cab = Math.min(largo * 0.42, Math.max(largo * 0.28, grueso * 1.05), grueso * 1.4); // largo del glande: aunque el pene se vea corto, el glande no se aplana
  const xc = largo - cab; // el cuello, donde empieza el glande
  const h = curva * r;
  // Un punto del dibujo: `x` a lo largo y `o` hacia el lomo (-) o la panza (+), en radios, siguiendo la curva.
  const pt = (x: number, o: number): [number, number] => {
    const t = x / largo;
    const dy = 4 * h * (1 - 2 * t), n = Math.hypot(largo, dy) || 1;
    return mapa(x - (dy / n) * o * r, 4 * h * t * (1 - t) + (largo / n) * o * r);
  };
  const P = (x: number, o: number): string => { const q = pt(x, o); return `${f(q[0])} ${f(q[1])}`; };
  // una línea suave por una lista de puntos
  const suave = (ps: readonly (readonly [number, number])[]): string => {
    let d = `${f(ps[0][0])} ${f(ps[0][1])}`;
    for (let i = 1; i < ps.length - 1; i++) d += ` Q${f(ps[i][0])} ${f(ps[i][1])} ${f((ps[i][0] + ps[i + 1][0]) / 2)} ${f((ps[i][1] + ps[i + 1][1]) / 2)}`;
    const u = ps[ps.length - 1];
    return `${d} L${f(u[0])} ${f(u[1])}`;
  };
  const paso = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // Medio ancho del tronco por el lomo y por la panza (u de 0 en la raíz a 1 en el cuello).
  const lomo = (u: number): number => 0.97 + 0.3 * Math.exp(-u / 0.1) + 0.06 * Math.sin(Math.PI * u) - 0.1 * paso(0.78, 1, u);
  const panzaW = (u: number): number => 0.98 + 0.24 * Math.exp(-u / 0.12) + 0.12 * Math.sin(Math.PI * Math.pow(u, 0.8)) - 0.12 * paso(0.8, 1, u);
  const N = 14;
  const us = Array.from({ length: N + 1 }, (_, i) => i / N);
  const finL = xc + cab * 0.15, finP = xc + cab * 0.4; // el tronco sigue un poco debajo del glande
  const arriba = us.map((u) => pt(finL * u, -lomo(u)));
  const abajo = us.map((u) => pt(finP * u, panzaW(u)));
  const tronco = `M${suave(arriba)} L${suave(abajo.slice().reverse())} Q${P(-r * 0.5, 0)} ${f(arriba[0][0])} ${f(arriba[0][1])}Z`;
  // la panza del tronco, más oscura, y la costura que corre por abajo hasta el frenillo
  const medio = us.map((u) => pt(finP * u, panzaW(u) * 0.42));
  const panza = `M${suave(medio)} L${suave(abajo.slice().reverse())}Z`;
  const rafe = `M${suave(us.filter((u) => u > 0.04).map((u) => pt(finP * u, panzaW(u) * 0.78)))}`;
  // El glande. xD: la corona por el lomo; xV: el frenillo, más adelante.
  const xD = xc - cab * 0.06, xV = xc + cab * 0.34;
  const fl = 1 - 0.22 * Math.max(0, Math.min(1, prepucio)); // floja, el casco abulta menos bajo la piel
  const glande =
    `M${P(xD, -1.24 * fl)} C${P(xD + cab * 0.36, -1.44 * fl)} ${P(largo - cab * 0.22, -1.2 * fl)} ${P(largo - cab * 0.02, -0.5)} ` +
    `C${P(largo + cab * 0.1, -0.14)} ${P(largo + cab * 0.1, 0.36)} ${P(largo - cab * 0.06, 0.64)} ` +
    `C${P(largo - cab * 0.3, 0.92)} ${P(xV + cab * 0.24, 1.04)} ${P(xV, 0.9)} ` +
    `C${P(xV - cab * 0.22, 0.5)} ${P(xc - cab * 0.02, -0.35)} ${P(xD - cab * 0.1, -0.98 * fl)} ` +
    `Q${P(xD - cab * 0.13, -1.22 * fl)} ${P(xD, -1.24 * fl)}Z`;
  const orilla = `M${P(xD - cab * 0.1, -0.98 * fl)} C${P(xc - cab * 0.02, -0.35)} ${P(xV - cab * 0.22, 0.5)} ${P(xV, 0.9)}`;
  // lo de abajo del glande, más oscuro, y el frenillo que sube a la abertura
  const bajoGlande =
    `M${P(xV, 0.9)} C${P(xV + cab * 0.24, 1.04)} ${P(largo - cab * 0.3, 0.92)} ${P(largo - cab * 0.1, 0.62)} ` +
    `C${P(largo - cab * 0.35, 0.5)} ${P(xV + cab * 0.2, 0.55)} ${P(xV - cab * 0.1, 0.62)}Z`;
  const sombraCuello = `M${P(xD - cab * 0.2, -0.62)} C${P(xc - cab * 0.14, -0.25)} ${P(xV - cab * 0.4, 0.25)} ${P(xV - cab * 0.22, 0.55)}`;
  const frenillo = `M${P(xV, 0.86)} Q${P(xV + cab * 0.3, 0.6)} ${P(largo - cab * 0.12, 0.34)}`;
  const raja = `M${P(largo - cab * 0.03, 0)} Q${P(largo - cab * 0.13, 0.17)} ${P(largo - cab * 0.05, 0.36)}`;
  // dos venas: una larga que serpentea por el lomo y una rama más corta
  const vena = `M${P(largo * 0.05, -0.45)} C${P(largo * 0.22, -0.85)} ${P(largo * 0.36, 0)} ${P(largo * 0.5, -0.5)} S${P(xc * 0.88, -0.2)} ${P(xc - cab * 0.2, -0.6)}`;
  const rama = `M${P(largo * 0.3, -0.34)} C${P(largo * 0.38, 0.2)} ${P(largo * 0.46, 0.05)} ${P(xc * 0.74, 0.32)}`;
  const brillo = `M${P(largo * 0.12, -0.74)} C${P(largo * 0.35, -0.76)} ${P(xc * 0.6, -0.76)} ${P(xc * 0.86, -0.62)}`;
  return { r, cab, xc, xD, finL, finP, us, pt, P, suave, paso, lomo, panzaW, tronco, panza, rafe, glande, orilla, bajoGlande, sombraCuello, frenillo, raja, vena, rama, brillo };
}

/**
 * De lado, con la raíz en (0, 0) y la punta hacia +x; el lomo hacia -y. `grueso` es el diámetro del
 * tronco. No es un tubo: va curvada (`curva`, en radios: positiva se arquea hacia el lomo, como
 * parada; negativa cuelga), la raíz se ensancha y se redondea para perderse en el cuerpo, el tronco
 * se abulta a la mitad y por abajo (el canal), y se angosta en el cuello. El glande es un casco: la
 * corona sobresale del tronco y va inclinada (más atrás por el lomo, más adelante en el frenillo), y
 * la punta queda un poco abajo del centro. Con `huevos` dibuja la bolsa colgando bajo la raíz.
 * `prepucio` (0 a 1) es cuánto del glande tapa la piel: floja lo cubre casi todo, dura nada.
 */
/** La silueta del tronco de `vergaDeLado` (sin el glande), para recortar sombras encima. */
export function troncoDeLado(largo: number, grueso: number, prepucio = 0, curva = 0.3): string {
  return trazosVerga(largo, grueso, prepucio, curva).tronco;
}

export function vergaDeLado(largo: number, grueso: number, piel: string, borde: string, huevos = true, prepucio = 0, curva = 0.3): string {
  const { r, cab, xc, xD, pt, P, paso, lomo, panzaW, tronco, panza, rafe, glande, orilla, bajoGlande, sombraCuello, frenillo, raja, vena, rama, brillo } = trazosVerga(largo, grueso, prepucio, curva);
  const glandeColor = colorGlande(piel);
  const oscuro = mezclar(glandeColor, '#5a2030', 0.45);
  const anchoVena = Math.max(0.5, r * 0.15);
  // la bolsa: cuelga atrás de la raíz, un huevo más abajo que el otro, con su costura y sus arrugas
  const colorBolsa = mezclar(piel, '#7a4a44', 0.18);
  const bolsa = huevos
    ? `<path d="M${f(-r * 0.9)} ${f(r * 0.5)} C${f(-r * 2.1)} ${f(r * 0.9)} ${f(-r * 2.2)} ${f(r * 3.1)} ${f(-r * 0.9)} ${f(r * 3.3)} ` +
      `C${f(-r * 0.3)} ${f(r * 3.4)} ${f(r * 0.1)} ${f(r * 3.0)} ${f(r * 0.5)} ${f(r * 2.95)} ` +
      `C${f(r * 1.7)} ${f(r * 2.8)} ${f(r * 2.1)} ${f(r * 1.5)} ${f(r * 1.3)} ${f(r * 0.6)}Z" fill="${colorBolsa}" stroke="${borde}" stroke-width="0.8" stroke-linejoin="round"/>` +
      `<path d="M${f(-r * 1.5)} ${f(r * 2.4)} Q${f(-r * 0.8)} ${f(r * 3.1)} ${f(r * 0.9)} ${f(r * 2.5)}" fill="none" stroke="${mezclar(piel, '#4a2a2a', 0.35)}" stroke-width="${f(r * 0.4)}" stroke-linecap="round" opacity="0.3"/>` +
      `<path d="M${f(r * 0.1)} ${f(r * 1.2)} C${f(-r * 0.1)} ${f(r * 1.9)} ${f(r * 0.2)} ${f(r * 2.4)} ${f(r * 0.05)} ${f(r * 3.0)}" fill="none" stroke="${borde}" stroke-width="0.6" opacity="0.5"/>` +
      [[-1.2, 1.4], [-0.6, 1.7], [0.8, 1.5]].map(([x, y]) => `<path d="M${f(r * x)} ${f(r * y)} q${f(r * 0.16)} ${f(r * 0.25)} ${f(r * 0.04)} ${f(r * 0.55)}" fill="none" stroke="${borde}" stroke-width="0.45" opacity="0.4"/>`).join('')
    : '';
  // la piel que cubre el glande cuando no está dura: lo envuelve y, si lo tapa todo, acaba en un pico arrugado
  const p = Math.max(0, Math.min(1, prepucio));
  const hasta = xc + cab * 0.98 * p;
  const pico = cab * 0.2 * paso(0.6, 1, p);
  const funda = p > 0.04
    ? `<path d="M${P(xc - cab * 0.35, -lomo(0.93))} C${P(xc, -1.02)} ${P(xc + (hasta - xc) * 0.55, -1.28)} ${P(hasta - cab * 0.12, -0.78)} ` +
      `C${P(hasta + pico * 0.5, -0.5)} ${P(hasta + pico, -0.3)} ${P(hasta + pico, 0.04)} ` +
      `C${P(hasta + pico, 0.4)} ${P(hasta + pico * 0.5, 0.6)} ${P(hasta - cab * 0.12, 0.84)} ` +
      `C${P(xc + (hasta - xc) * 0.6, 1.1)} ${P(xc + cab * 0.1, 0.96)} ${P(xc - cab * 0.35, panzaW(0.8))}" fill="${piel}" stroke="${borde}" stroke-width="0.8" stroke-linejoin="round"/>` +
      `<path d="M${P(xc - cab * 0.3, panzaW(0.8) * 0.6)} Q${P(xc + (hasta - xc) * 0.5, 0.78)} ${P(hasta - cab * 0.16, 0.56)}" fill="none" stroke="${mezclar(piel, '#5a3030', 0.3)}" stroke-width="${f(r * 0.4)}" stroke-linecap="round" opacity="0.35"/>` +
      // las arrugas de la orilla y, si lo tapa todo, la abertura asomando
      `<path d="M${P(hasta - cab * 0.1, -0.5)} Q${P(hasta - cab * 0.22, -0.2)} ${P(hasta - cab * 0.08, 0)} M${P(hasta - cab * 0.14, 0.14)} Q${P(hasta - cab * 0.26, 0.4)} ${P(hasta - cab * 0.12, 0.6)} M${P(hasta - cab * 0.4, -0.7)} Q${P(hasta - cab * 0.5, -0.3)} ${P(hasta - cab * 0.42, 0)}" fill="none" stroke="${borde}" stroke-width="0.5" opacity="0.45"/>` +
      (p > 0.6 ? `<ellipse cx="${f(pt(hasta + pico * 0.85, 0.04)[0])}" cy="${f(pt(hasta + pico * 0.85, 0.04)[1])}" rx="${f(Math.max(0.5, cab * 0.05))}" ry="${f(r * 0.2)}" fill="${mezclar(glandeColor, '#5a2030', 0.3)}"/>` : '')
    : '';
  return (
    bolsa +
    `<path d="${tronco}" fill="${piel}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    // la panza en sombra, difuminada para que lo redondo no se vea como dos caras planas
    `<filter id="vlSuave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(Math.max(0.6, r * 0.18))}"/></filter>` +
    `<path d="${panza}" fill="${mezclar(piel, '#5a3030', 0.3)}" fill-opacity="0.38" filter="url(#vlSuave)"/>` +
    `<path d="${rafe}" fill="none" stroke="${mezclar(piel, '#5a3030', 0.4)}" stroke-width="${f(Math.max(0.5, r * 0.14))}" stroke-linecap="round" opacity="0.22" filter="url(#vlSuave)"/>` +
    `<path d="${vena}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.38)}" stroke-width="${f(anchoVena)}" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="${rama}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.32)}" stroke-width="${f(anchoVena * 0.75)}" stroke-linecap="round" opacity="0.65"/>` +
    `<path d="${brillo}" fill="none" stroke="#fff" stroke-opacity="0.3" stroke-width="${f(Math.max(0.6, r * 0.22))}" stroke-linecap="round"/>` +
    // la sombra que la corona le echa al cuello
    `<path d="${sombraCuello}" fill="none" stroke="${mezclar(piel, '#4a2a2a', 0.5)}" stroke-width="${f(Math.max(0.8, r * 0.36))}" stroke-linecap="round" opacity="0.28"/>` +
    `<path d="${glande}" fill="${glandeColor}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="${bajoGlande}" fill="${oscuro}" fill-opacity="0.3"/>` +
    // la orilla de la corona, más oscura, el frenillo, el brillo del casco y la abertura
    `<path d="${orilla}" fill="none" stroke="${oscuro}" stroke-width="${f(Math.max(0.6, r * 0.16))}" stroke-linecap="round" opacity="0.7"/>` +
    `<path d="${frenillo}" fill="none" stroke="${oscuro}" stroke-width="${f(Math.max(0.4, r * 0.09))}" stroke-linecap="round" opacity="0.5"/>` +
    `<path d="M${P(xD + cab * 0.28, -0.98)} Q${P(xD + cab * 0.55, -0.98)} ${P(largo - cab * 0.3, -0.62)}" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="${f(Math.max(0.6, r * 0.24))}" stroke-linecap="round"/>` +
    `<path d="${raja}" stroke="${mezclar(glandeColor, '#5a2030', 0.6)}" stroke-width="${f(Math.max(0.7, r * 0.13))}" fill="none" stroke-linecap="round"/>` +
    funda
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
    `M0 ${f(-r * 1.0)} C${f(xc * 0.4)} ${f(-r * 1.08)} ${f(xc * 0.8)} ${f(-r * 0.98)} ${f(xc)} ${f(-r * 0.84)} ` +
    `L${f(xc - cab * 0.08)} ${f(-r * 1.2)} C${f(xc + cab * 0.4)} ${f(-r * 1.3)} ${f(largo)} ${f(-r * 0.7)} ${f(largo)} ${f(r * 0.1)} ` +
    `C${f(largo)} ${f(r * 0.7)} ${f(xc + cab * 0.6)} ${f(r * 1.08)} ${f(xc + cab * 0.3)} ${f(r * 0.92)} ` +
    `C${f(xc * 0.8)} ${f(r * 1.04)} ${f(xc * 0.4)} ${f(r * 1.12)} 0 ${f(r * 1.0)}`;
  return (
    `<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(ang)})">` +
    `<path d="${forma}" fill="#7fe3ff" fill-opacity="0.22" stroke="#bff3ff" stroke-width="0.8" stroke-opacity="0.95" stroke-linejoin="round"/>` +
    `<path d="M${f(xc - cab * 0.08)} ${f(-r * 1.2)} Q${f(xc)} ${f(-r * 0.1)} ${f(xc + cab * 0.3)} ${f(r * 0.92)}" fill="none" stroke="#bff3ff" stroke-width="0.6" stroke-opacity="0.8"/>` +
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
    `M${f(cx - r * 1.2)} ${f(yBase)} C${f(cx - r * 0.98)} ${f(yBase - (yBase - yPunta) * 0.3)} ${f(cx - r * 1.14)} ${f(yPunta + r * 2.4)} ${f(cx - r * 0.88)} ${f(yPunta)} ` +
    `L${f(cx + r * 0.88)} ${f(yPunta)} C${f(cx + r * 1.14)} ${f(yPunta + r * 2.4)} ${f(cx + r * 0.98)} ${f(yBase - (yBase - yPunta) * 0.3)} ${f(cx + r * 1.2)} ${f(yBase)} Z`;
  const vena = `M${f(cx - r * 0.3)} ${f(yBase)} C${f(cx - r * 0.6)} ${f(yBase - (yBase - yPunta) * 0.3)} ${f(cx + r * 0.1)} ${f(yBase - (yBase - yPunta) * 0.55)} ${f(cx - r * 0.2)} ${f(yPunta + r * 1.2)}`;
  const g = Math.max(0, Math.min(1, asoma));
  // el casco: la corona sobresale a los lados del cuello y se cierra en una punta redonda con su raja
  const alto = r * 2.1 * g;
  const glande = g > 0.02
    ? `<path d="M${f(cx - r * 0.9)} ${f(yPunta + 1)} C${f(cx - r * 1.3)} ${f(yPunta + 1)} ${f(cx - r * 1.36)} ${f(yPunta - alto * 0.3)} ${f(cx - r * 1.1)} ${f(yPunta - alto * 0.55)} ` +
      `C${f(cx - r * 0.8)} ${f(yPunta - alto * 0.86)} ${f(cx - r * 0.4)} ${f(yPunta - alto)} ${f(cx)} ${f(yPunta - alto)} ` +
      `C${f(cx + r * 0.4)} ${f(yPunta - alto)} ${f(cx + r * 0.8)} ${f(yPunta - alto * 0.86)} ${f(cx + r * 1.1)} ${f(yPunta - alto * 0.55)} ` +
      `C${f(cx + r * 1.36)} ${f(yPunta - alto * 0.3)} ${f(cx + r * 1.3)} ${f(yPunta + 1)} ${f(cx + r * 0.9)} ${f(yPunta + 1)} Z" fill="${colorGlande(piel)}" stroke="${borde}" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<path d="M${f(cx - r * 1.12)} ${f(yPunta - alto * 0.12)} Q${f(cx)} ${f(yPunta - alto * 0.34)} ${f(cx + r * 1.12)} ${f(yPunta - alto * 0.12)}" fill="none" stroke="${mezclar(colorGlande(piel), '#5a2030', 0.45)}" stroke-width="${f(Math.max(0.8, r * 0.12))}" opacity="${f(0.6 * g)}" stroke-linecap="round"/>` +
      `<ellipse cx="${f(cx - r * 0.45)}" cy="${f(yPunta - alto * 0.62)}" rx="${f(r * 0.3)}" ry="${f(alto * 0.12)}" fill="#fff" fill-opacity="0.35"/>` +
      `<path d="M${f(cx)} ${f(yPunta - alto * 0.97)} L${f(cx)} ${f(yPunta - alto * 0.8)}" stroke="${mezclar(colorGlande(piel), '#5a2030', 0.6)}" stroke-width="${f(Math.max(0.8, r * 0.1))}" stroke-linecap="round"/>`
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

/** Una pieza que es parte del cuerpo: `forma` se suma a la silueta de él y `encima` son sus detalles. */
export interface ParteUnida { forma: string; encima: string; /** dónde quedó dibujada la punta (blanda es más corta y curva) */ punta?: P2 }

/**
 * La verga como parte del cuerpo de él, de `raiz` a `punta` (ya proyectadas). No es una pieza pegada:
 * su `forma` entra en la misma silueta que el torso y las piernas (misma piel, mismo contorno), así
 * que en la base no hay línea. `encima` trae solo los detalles: el glande, un borde tenue que nace
 * ya sobre el tronco, la sombra de abajo y el brillo. `id` es un nombre único para su degradado.
 */
export function vergaUnida(raiz: P2, punta: P2, grueso: number, piel: string, borde: string, ereccion: number, id: string, climax = 0): ParteUnida {
  const e = Math.max(0, Math.min(1, ereccion));
  const dx = punta[0] - raiz[0], dy = punta[1] - raiz[1];
  const L0 = Math.hypot(dx, dy);
  const g = grueso * (0.94 + 0.06 * e);
  const largo = L0 * (0.62 + 0.38 * e);
  const prep = Math.max(0, 1 - e * 1.6);
  const cx0 = Math.max(0, Math.min(1, climax));
  // en pleno clímax: el glande se hincha y se pone más rojo, el tronco se encarna y las venas se marcan
  const glandeColor = mezclar(colorGlande(piel), '#c9475c', 0.38 * cx0);
  const oscuro = mezclar(glandeColor, '#8a3a4a', 0.4);
  if (largo < g * 1.35) {
    // de frente: queda dentro de la silueta; el tronco es la misma piel y solo se marca el glande
    const k = largo / (L0 || 1);
    const cx = raiz[0] + dx * k, cy = raiz[1] + dy * k, r = g / 2;
    return {
      punta: [cx, cy],
      forma: '',
      encima:
        `<ellipse cx="${f((raiz[0] + cx) / 2)}" cy="${f((raiz[1] + cy) / 2)}" rx="${f(r * 1.08)}" ry="${f(r * 1.08)}" fill="${piel}"/>` +
        `<path d="M${f(cx - r * 1.05)} ${f(cy + r * 0.2)} Q${f(cx)} ${f(cy + r * 1.5)} ${f(cx + r * 1.05)} ${f(cy + r * 0.2)}" fill="none" stroke="${borde}" stroke-width="0.6" stroke-linecap="round" opacity="0.45"/>` +
        `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.02)}" fill="${prep > 0.5 ? piel : glandeColor}" stroke="${borde}" stroke-width="0.6" stroke-opacity="0.6"/>` +
        (prep > 0.5 ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.4)}" fill="${glandeColor}"/>` : '') +
        `<ellipse cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.4)}" rx="${f(r * 0.3)}" ry="${f(r * 0.18)}" fill="#fff" fill-opacity="0.35"/>` +
        `<path d="M${f(cx)} ${f(cy - r * 0.28)} L${f(cx)} ${f(cy + r * 0.28)}" stroke="${oscuro}" stroke-width="0.8" stroke-linecap="round"/>`,
    };
  }
  const an = Math.atan2(dy, dx), co = Math.cos(an), si = Math.sin(an);
  const s = dx < -0.01 ? -1 : 1; // que el lomo quede hacia la panza aunque apunte a la izquierda
  const mapa: Mapa = (x, y) => [raiz[0] + x * co - s * y * si, raiz[1] + x * si + s * y * co];
  const t = trazosVerga(largo, g, prep, -0.35 + 0.65 * e, mapa);
  const { r, cab, xD, finL, finP, us, pt, P, suave, lomo, panzaW } = t;
  const arriba = us.map((u) => pt(finL * u, -lomo(u))), abajo = us.map((u) => pt(finP * u, panzaW(u)));
  // la raíz se mete en el cuerpo: ahí la silueta es una sola
  const tronco = `M${suave(arriba)} L${suave(abajo.slice().reverse())} Q${P(-r * 2.4, 0)} ${f(arriba[0][0])} ${f(arriba[0][1])}Z`;
  // El degradado solo cubre la raíz: ahí el tono y el borde nacen de la piel del cuerpo, sin línea.
  const g0 = mapa(-r * 2.3, 0), g1 = mapa(-r * 1.7, 0); // el tronco: casi sólido hasta la raíz, tapa la línea del cuerpo
  const d0 = mapa(-r * 1.4, 0), d1 = mapa(r * 2.4, 0); // venas, brillo y sombras: salen poco a poco desde la base
  const tono = mezclar(piel, '#d98a86', 0.22 * cx0); // el tronco, del mismo tono que el cuerpo (más encarnado al venirse)
  const grad = (nombre: string, color: string): string => `<linearGradient id="${nombre}" gradientUnits="userSpaceOnUse" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}"/></linearGradient>`;
  const gradD = (nombre: string, color: string): string => `<linearGradient id="${nombre}" gradientUnits="userSpaceOnUse" x1="${f(d0[0])}" y1="${f(d0[1])}" x2="${f(d1[0])}" y2="${f(d1[1])}"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset="1" stop-color="${color}"/></linearGradient>`;
  const anchoVena = Math.max(0.5, r * 0.15);
  const p = Math.max(0, Math.min(1, prep));
  const hasta = t.xc + cab * 0.98 * p, pico = cab * 0.2 * t.paso(0.6, 1, p);
  // floja: la piel envuelve el glande
  const funda = p > 0.04
    ? `M${P(t.xc - cab * 0.35, -lomo(0.93))} C${P(t.xc, -1.02)} ${P(t.xc + (hasta - t.xc) * 0.55, -1.28)} ${P(hasta - cab * 0.12, -0.78)} ` +
      `C${P(hasta + pico * 0.5, -0.5)} ${P(hasta + pico, -0.3)} ${P(hasta + pico, 0.04)} C${P(hasta + pico, 0.4)} ${P(hasta + pico * 0.5, 0.6)} ${P(hasta - cab * 0.12, 0.84)} ` +
      `C${P(t.xc + (hasta - t.xc) * 0.6, 1.1)} ${P(t.xc + cab * 0.1, 0.96)} ${P(t.xc - cab * 0.35, panzaW(0.8))}Z`
    : '';
  return {
    punta: pt(largo, 0),
    forma: '', // sin contorno: va encima del cuerpo, sin ninguna línea alrededor
    encima:
      grad(`${id}t`, '#ffffff') + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1800" height="1800"><rect x="-600" y="-600" width="1800" height="1800" fill="url(#${id}t)"/></mask><g mask="url(#${id}m)">` +
      // el tronco entero, sólido, con todo su detalle: la panza más oscura, la costura, las venas y el brillo
      `<path d="${tronco}" fill="${tono}"/>` +
      '</g>' +
      gradD(`${id}u`, '#ffffff') + `<mask id="${id}n" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1800" height="1800"><rect x="-600" y="-600" width="1800" height="1800" fill="url(#${id}u)"/></mask><g mask="url(#${id}n)">` +
      `<filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f(Math.max(0.5, r * 0.3))}"/></filter><clipPath id="${id}c"><path d="${tronco}"/></clipPath>` +
      `<g clip-path="url(#${id}c)"><path d="${t.panza}" fill="${mezclar(piel, '#a8584e', 0.4)}" fill-opacity="0.34" filter="url(#${id}f)"/></g>` +
      `<path d="${t.rafe}" fill="none" stroke="${mezclar(piel, '#8a4a44', 0.4)}" stroke-width="${f(Math.max(0.4, r * 0.1))}" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="${t.vena}" fill="none" stroke="${mezclar(piel, '#6a5a8a', 0.36)}" stroke-width="${f(anchoVena * (0.6 + 0.5 * cx0))}" stroke-linecap="round" opacity="${f(0.4 + 0.35 * cx0)}"/>` +
      `<path d="${t.rama}" fill="none" stroke="${mezclar(piel, '#6a5a8a', 0.3)}" stroke-width="${f(anchoVena * (0.45 + 0.4 * cx0))}" stroke-linecap="round" opacity="${f(0.32 + 0.3 * cx0)}"/>` +
      `<path d="${t.brillo}" fill="none" stroke="#fff" stroke-opacity="0.34" stroke-width="${f(Math.max(0.6, r * 0.22))}" stroke-linecap="round"/>` +
      '</g>' +
      `<path d="${t.sombraCuello}" fill="none" stroke="${mezclar(piel, '#6a3a34', 0.5)}" stroke-width="${f(Math.max(0.8, r * 0.36))}" stroke-linecap="round" opacity="0.26"/>` +
      `<path d="${t.glande}" fill="${glandeColor}"/>` +
      `<path d="${t.bajoGlande}" fill="${oscuro}" fill-opacity="0.3"/>` +
      `<path d="${t.orilla}" fill="none" stroke="${oscuro}" stroke-width="${f(Math.max(0.6, r * 0.16))}" stroke-linecap="round" opacity="0.7"/>` +
      `<path d="${t.frenillo}" fill="none" stroke="${oscuro}" stroke-width="${f(Math.max(0.4, r * 0.09))}" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="M${P(xD + cab * 0.28, -0.98)} Q${P(xD + cab * 0.55, -0.98)} ${P(largo - cab * 0.3, -0.62)}" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="${f(Math.max(0.6, r * 0.24))}" stroke-linecap="round"/>` +
      `<path d="${t.raja}" stroke="${oscuro}" stroke-width="${f(Math.max(0.6, r * 0.12))}" fill="none" stroke-linecap="round"/>` +
      (funda ? `<path d="${funda}" fill="${tono}"/><path d="M${P(hasta - cab * 0.1, -0.5)} Q${P(hasta - cab * 0.22, -0.2)} ${P(hasta - cab * 0.08, 0)}" fill="none" stroke="${borde}" stroke-width="0.5" opacity="0.4"/>` +
        (p > 0.6 ? `<circle cx="${f(pt(hasta + pico * 0.85, 0.04)[0])}" cy="${f(pt(hasta + pico * 0.85, 0.04)[1])}" r="${f(Math.max(0.5, r * 0.2))}" fill="${glandeColor}"/>` : '') : ''),
  };
}

/**
 * Los huevos, sin contorno: uno al fondo, más oscuro (`forma`, va antes del tronco), y otro adelante,
 * que cae encima de la base del pene (`encima`, va después). `raiz` es la base, `centro` dónde cuelgan,
 * `lado` el vector de la cadera en la escena y `adelante` hacia dónde apunta él en pantalla (-1 o 1).
 */
export function huevosUnidos(raiz: P2, centro: P2, lado: P2, r: number, piel: string, borde: string, id: string, adelante: number): ParteUnida {
  const bolsa = mezclar(piel, '#b9675c', 0.42);
  const sombra = mezclar(piel, '#8a4a44', 0.45);
  const arruga = mezclar(piel, '#7a4038', 0.5);
  const ovalo = (x: number, y: number, rx: number, ry: number): string => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
  const partes = (d: string): string => d.split(/(?=M)/).map((x) => `<path d="${x}"/>`).join('');
  // pegados bajo la base: el de adelante hacia el cuerpo (cae sobre la pierna) y el del fondo asoma hacia la punta
  // de frente se juntan al centro, uno junto al otro; de lado se escalonan (uno hacia el cuerpo, otro hacia la punta)
  const perfil = 1 - Math.min(1, Math.hypot(lado[0], lado[1]));
  const ax = centro[0] + lado[0] * r * 0.36 - adelante * r * 0.55 * perfil, ay = centro[1] + lado[1] * r * 0.36 - r * 0.05;
  const fx = centro[0] - lado[0] * r * 0.36 + adelante * r * 0.45 * perfil, fy = centro[1] - lado[1] * r * 0.36 + r * 0.15;
  // un saco que cuelga: angosto arriba, pesado y un poco chueco abajo
  const saco = (x: number, y: number): string =>
    `M${f(x - r * 0.78)} ${f(y - r * 0.55)} C${f(x - r * 0.98)} ${f(y + r * 0.45)} ${f(x - r * 0.7)} ${f(y + r * 1.2)} ${f(x + r * 0.1)} ${f(y + r * 1.22)} ` +
    `C${f(x + r * 0.85)} ${f(y + r * 1.2)} ${f(x + r * 1.0)} ${f(y + r * 0.4)} ${f(x + r * 0.8)} ${f(y - r * 0.5)} C${f(x + r * 0.6)} ${f(y - r * 0.98)} ${f(x - r * 0.6)} ${f(y - r * 0.98)} ${f(x - r * 0.78)} ${f(y - r * 0.55)}Z`;
  const bola = (x: number, y: number, n: string, color: string): string =>
    `<radialGradient id="${id}${n}" gradientUnits="userSpaceOnUse" cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.3)}" r="${f(r * 1.5)}"><stop offset="0" stop-color="${mezclar(color, '#ffffff', 0.12)}"/><stop offset="0.5" stop-color="${color}"/><stop offset="1" stop-color="${mezclar(color, sombra, 0.55)}"/></radialGradient>` +
    `<path d="${saco(x, y)}" fill="url(#${id}${n})" stroke="${mezclar(color, sombra, 0.6)}" stroke-width="0.45" stroke-opacity="0.7" stroke-linejoin="round"/>`;
  if (perfil < 0.5) {
    // de frente o de tres cuartos: una sola bolsa que cuelga bajo la base, pesada abajo y abierta hacia la otra pierna,
    // con la costura al centro y una muesca abajo donde se separan los dos
    // una bolsa que cuelga con las dos bolas marcadas: angosta arriba, bajo la base; abajo dos lóbulos y la muesca al centro
    const x = centro[0], y = centro[1] - r * 0.85;
    const X = (u: number): string => f(x + u * r), Y = (v: number): string => f(y + v * r);
    const forma =
      `M${X(-0.55)} ${Y(0)} C${X(-0.75)} ${Y(0.55)} ${X(-1.25)} ${Y(0.95)} ${X(-1.55)} ${Y(1.55)} ` +
      `C${X(-1.85)} ${Y(2.15)} ${X(-1.5)} ${Y(2.65)} ${X(-0.9)} ${Y(2.62)} ` +
      `C${X(-0.45)} ${Y(2.6)} ${X(-0.15)} ${Y(2.45)} ${X(0)} ${Y(2.3)} ` +
      `C${X(0.15)} ${Y(2.45)} ${X(0.45)} ${Y(2.6)} ${X(0.9)} ${Y(2.62)} ` +
      `C${X(1.5)} ${Y(2.65)} ${X(1.85)} ${Y(2.15)} ${X(1.55)} ${Y(1.55)} ` +
      `C${X(1.25)} ${Y(0.95)} ${X(0.75)} ${Y(0.55)} ${X(0.55)} ${Y(0)} ` +
      `C${X(0.3)} ${Y(-0.25)} ${X(-0.3)} ${Y(-0.25)} ${X(-0.55)} ${Y(0)}Z`;
    // cada bola se nota por su brillo y su sombra
    const lobulo = (u: number, n: string): string =>
      `<radialGradient id="${id}${n}" gradientUnits="userSpaceOnUse" cx="${X(u - 0.2)}" cy="${Y(1.75)}" r="${f(r * 1.15)}"><stop offset="0" stop-color="#ffffff" stop-opacity="0.2"/><stop offset="0.6" stop-color="#ffffff" stop-opacity="0"/></radialGradient>` +
      `<path d="${forma}" fill="url(#${id}${n})"/>`;
    return {
      forma: '',
      encima:
        // borra la sombra de la entrepierna detrás de la base: la piel se ve pareja
        `<radialGradient id="${id}p" gradientUnits="userSpaceOnUse" cx="${X(0)}" cy="${Y(0.1)}" r="${f(r * 2.2)}"><stop offset="0" stop-color="${piel}" stop-opacity="0.9"/><stop offset="0.4" stop-color="${piel}" stop-opacity="0.6"/><stop offset="0.75" stop-color="${piel}" stop-opacity="0.2"/><stop offset="1" stop-color="${piel}" stop-opacity="0"/></radialGradient>` +
        `<ellipse cx="${X(0)}" cy="${Y(0.1)}" rx="${f(r * 2.2)}" ry="${f(r * 1.6)}" fill="url(#${id}p)"/>` +
        // la bolsa nace del color de la piel arriba y se oscurece hacia abajo: un solo degradado, sin corte
        `<linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(2.65)}"><stop offset="0" stop-color="${piel}"/><stop offset="0.45" stop-color="${mezclar(piel, bolsa, 0.6)}"/><stop offset="1" stop-color="${mezclar(bolsa, sombra, 0.25)}"/></linearGradient>` +
        `<path d="${forma}" fill="url(#${id}b)"/>` +
        `<path d="M${X(-1.55)} ${Y(1.55)} C${X(-1.85)} ${Y(2.15)} ${X(-1.5)} ${Y(2.65)} ${X(-0.9)} ${Y(2.62)} C${X(-0.45)} ${Y(2.6)} ${X(-0.15)} ${Y(2.45)} ${X(0)} ${Y(2.3)} C${X(0.15)} ${Y(2.45)} ${X(0.45)} ${Y(2.6)} ${X(0.9)} ${Y(2.62)} C${X(1.5)} ${Y(2.65)} ${X(1.85)} ${Y(2.15)} ${X(1.55)} ${Y(1.55)}" fill="none" stroke="${mezclar(bolsa, sombra, 0.4)}" stroke-width="0.4" stroke-opacity="0.5" stroke-linecap="round"/>` +
        // la costura y las arrugas
        lobulo(-0.85, 'i') + lobulo(0.85, 'd') +
        `<path d="M${X(0)} ${Y(0.9)} C${X(-0.08)} ${Y(1.0)} ${X(0.08)} ${Y(1.7)} ${X(0)} ${Y(2.3)}" fill="none" stroke="${arruga}" stroke-width="0.4" stroke-linecap="round" opacity="0.4"/>` +
        `<path d="${[[-1.1, 1.3], [-0.6, 1.8], [1.1, 1.3], [0.6, 1.8]].map(([u, v]) => `M${X(u)} ${Y(v)} q${f(r * 0.15)} ${f(r * 0.2)} 0 ${f(r * 0.4)}`).join('')}" fill="none" stroke="${arruga}" stroke-width="0.35" stroke-linecap="round" opacity="0.3"/>`,
    };
  }
  return {
    forma: bola(fx, fy, 'f', mezclar(bolsa, '#6a352e', 0.3)),
    encima: bola(ax, ay, 'a', bolsa) +
      `<path d="${[-0.35, 0.05, 0.4].map((o) => `M${f(ax + r * o)} ${f(ay + r * 0.15)} q${f(r * 0.1)} ${f(r * 0.3)} 0 ${f(r * 0.6)}`).join('')}" fill="none" stroke="${arruga}" stroke-width="0.35" stroke-linecap="round" opacity="0.35"/>`,
  };
}

/**
 * Un chorro de leche: sale de la punta en la dirección del pene y cae en arco. No es una línea pareja:
 * es una cinta de grosor irregular, perlada y algo transparente, que se corta en tramos y termina en
 * grumos con brillo húmedo. `hasta` (0 a 1) es cuánto ha salido ya: así se anima mientras brota.
 */
function chorroDeLeche(punta: P2, dir: P2, k: number, largo: number, alza: number, ancho: number, desvio: number, hasta: number, semillaIni: number, desde = 0): string {
  const n = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / n, dy = dir[1] / n;
  const perla = '#f3f0e6', sombra = '#cfc8b6', brillo = '#ffffff';
  let semilla = semillaIni;
  const azar = (): number => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
  const L = largo * k;
  const ex = punta[0] + dx * L + desvio * k, ey = punta[1] + dy * L + L * 0.5;
  const cx = punta[0] + dx * L * 0.6 - dy * alza * k * 0.2, cy = punta[1] + dy * L * 0.6 - alza * k;
  const en = (t: number): [number, number] => {
    const u = 1 - t;
    return [u * u * punta[0] + 2 * u * t * cx + t * t * ex, u * u * punta[1] + 2 * u * t * cy + t * t * ey];
  };
  const h = Math.max(0, Math.min(1, hasta)), c0 = Math.max(0, Math.min(1, desde)); // la cabeza y la cola del chorro
  let out = '';
  for (const [a0, b0] of [[0, 0.55], [0.58, 0.8], [0.83, 0.91]]) {
    const a = Math.max(a0, c0), b = Math.min(b0, h);
    if (b - a < 0.02) { for (let j = 0; j <= 10; j++) azar(); continue; }
    const N = 10, ida: string[] = [], vuelta: string[] = [], luz: string[] = [];
    for (let j = 0; j <= N; j++) {
      const t = a + ((b - a) * j) / N;
      const [x, y] = en(t), [x2, y2] = en(Math.min(1, t + 0.01));
      const tx = x2 - x, ty = y2 - y, tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
      // grueso al salir, se adelgaza, y se abulta y estrecha sin orden
      const punto = Math.sin((Math.PI * (t - a0)) / (b0 - a0));
      const w = ancho * k * (1.15 - 0.75 * t) * (0.55 + 0.45 * punto) * (0.8 + 0.4 * azar());
      ida.push(`${f(x + nx * w * 0.5)} ${f(y + ny * w * 0.5)}`);
      vuelta.unshift(`${f(x - nx * w * 0.5)} ${f(y - ny * w * 0.5)}`);
      luz.push(`${f(x + nx * w * 0.2)} ${f(y + ny * w * 0.2)}`);
    }
    out += `<path d="M${ida.join(' L')} L${vuelta.join(' L')}Z" fill="${perla}" fill-opacity="0.86" stroke="${sombra}" stroke-opacity="0.35" stroke-width="0.35" stroke-linejoin="round"/>` +
      `<path d="M${luz.slice(1, -2).join(' L')}" fill="none" stroke="${brillo}" stroke-opacity="0.75" stroke-width="${f(ancho * k * 0.18)}" stroke-linecap="round"/>`;
  }
  // grumos al final: gotas aplastadas de distinto tamaño, con su brillito (solo cuando ya llegó hasta allá)
  for (let j = 0; j < 3; j++) {
    const t = 0.93 + j * 0.035;
    const rx = ancho * k * (0.55 - j * 0.12) * (0.8 + 0.4 * azar()), ry = rx * (0.7 + 0.2 * azar());
    const ox = (azar() - 0.5) * 2 * k, oy = j * 1.6 * k;
    if (h < t || c0 > t + 0.04) continue;
    const [x, y] = en(Math.min(1, t));
    out += `<ellipse cx="${f(x + ox)}" cy="${f(y + oy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${perla}" fill-opacity="0.85" stroke="${sombra}" stroke-opacity="0.3" stroke-width="0.3"/>` +
      `<ellipse cx="${f(x + ox - rx * 0.3)}" cy="${f(y + oy - ry * 0.35)}" rx="${f(rx * 0.32)}" ry="${f(ry * 0.22)}" fill="${brillo}" fill-opacity="0.7"/>`;
  }
  return out;
}

/** Los chorros ya salidos, todos a la vez (para una foto fija). `fuerza` (0 a 1) da cuántos y qué tan lejos. */
export function chorrosDe(punta: P2, dir: P2, k: number, fuerza: number): string {
  const fz = Math.max(0, Math.min(1, fuerza));
  if (fz <= 0) return '';
  const m = 0.55 + 0.45 * fz;
  return chorroDeLeche(punta, dir, k, 30 * m, 8, 2.3, 1.5, 1, 7) +
    (fz > 0.3 ? chorroDeLeche(punta, dir, k, 20 * m, 5, 1.9, -1.2, 1, 11) : '') +
    (fz > 0.6 ? chorroDeLeche(punta, dir, k, 12 * m, 3, 1.6, 0.6, 1, 23) : '');
}

/** Cada cuánto palpita al venirse (segundos) y cuántas veces echa. */
export const PULSO_CORRIDA = 0.75;
export const PULSOS_CORRIDA = 5;

/**
 * Cómo va el clímax a los `t` segundos: en qué pulso va, qué tan fuerte aprieta ahorita (0 a 1:
 * sube rápido y suelta despacio) y qué tan fuerte es ese chorro (cada uno más débil).
 */
export function pulsoDeCorrida(t: number): { pulso: number; avance: number; aprieta: number; fuerza: number } {
  const pulso = Math.max(0, Math.floor(t / PULSO_CORRIDA));
  const avance = (t - pulso * PULSO_CORRIDA) / PULSO_CORRIDA;
  const fuera = pulso >= PULSOS_CORRIDA;
  const fuerza = fuera ? 0 : [1, 0.8, 0.55, 0.35, 0.2][pulso];
  // el apretón: sube en el primer 18% del pulso y se suelta hasta la mitad
  const aprieta = fuera ? 0 : avance < 0.18 ? avance / 0.18 : Math.max(0, 1 - (avance - 0.18) / 0.42);
  return { pulso, avance, aprieta: aprieta * (0.4 + 0.6 * fuerza), fuerza };
}

/**
 * Los chorros mientras se viene, a los `t` segundos. Cada uno brota de la punta en su apretón, se despega
 * y sale volando por su arco hasta perderse; solo el último se queda colgando de la punta y escurre.
 * Cada chorro es más corto que el anterior.
 */
export function chorrosEnCurso(punta: P2, dir: P2, k: number, t: number): string {
  let out = '';
  for (let j = 0; j < PULSOS_CORRIDA; j++) {
    const s = (t - j * PULSO_CORRIDA) / PULSO_CORRIDA; // cuánto lleva este chorro, en pulsos
    if (s <= 0.08) break;
    const ultimo = j === PULSOS_CORRIDA - 1;
    const fz = [1, 0.8, 0.55, 0.35, 0.2][j];
    const cabeza = Math.min(1, (s - 0.08) / 0.4);
    // la cola se despega de la punta cuando termina el apretón y alcanza a la cabeza al final del arco
    const cola = ultimo ? 0 : Math.max(0, Math.min(1, (s - 0.4) / 0.55));
    if (cola >= 0.97) continue;
    const L = ultimo ? 6 : 30 * (0.4 + 0.6 * fz), al = ultimo ? 0.5 : 8 * fz + 1, an = 1.4 + 0.9 * fz;
    out += chorroDeLeche(punta, dir, k, L, al, an, j % 2 ? -1.2 : 1.5, cabeza, 7 + j * 13, cola);
  }
  // el último se queda: escurre de la punta según hacia dónde apunte
  const fin = (t - (PULSOS_CORRIDA - 1) * PULSO_CORRIDA) / 1.5;
  if (fin > 0) out += escurridoDe(punta, [punta[0] - dir[0], punta[1] - dir[1]], k, Math.min(1, fin));
  return out;
}

/** Una tira de leche de ancho variable: orilla transparente, cuerpo, centro espeso y brillo. */
function hiloLeche(pts: { x: number; y: number; w: number }[]): string {
  if (pts.length < 2) return '';
  const lados = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1;
    return { nx: -ty / tl, ny: tx / tl };
  });
  const forma = (k: number): string => {
    const ida = pts.map((p, i) => `${f(p.x + lados[i].nx * p.w * k)} ${f(p.y + lados[i].ny * p.w * k)}`);
    const vuelta = pts.map((p, i) => `${f(p.x - lados[i].nx * p.w * k)} ${f(p.y - lados[i].ny * p.w * k)}`).reverse();
    return `M${ida.join(' L')} L${vuelta.join(' L')}Z`;
  };
  const luz = pts.slice(1, -1).map((p, i) => `${f(p.x + lados[i + 1].nx * p.w * 0.2 - 0.12)} ${f(p.y + lados[i + 1].ny * p.w * 0.2)}`).join(' L');
  return (
    `<path d="${forma(0.6)}" fill="#f1ece1" fill-opacity="0.35"/>` +
    `<path d="${forma(0.45)}" fill="#efe9dc" fill-opacity="0.72"/>` +
    `<path d="${forma(0.25)}" fill="#f8f5ee" fill-opacity="0.85"/>` +
    (luz ? `<path d="M${luz}" fill="none" stroke="#fff" stroke-opacity="0.8" stroke-width="${f(Math.max(0.25, Math.max(...pts.map((p) => p.w)) * 0.12))}" stroke-linecap="round"/>` : '')
  );
}

/** La gota que se junta al final: más gorda abajo, con su brillito. */
function gotaLeche(x: number, y: number, r: number): string {
  return (
    `<ellipse cx="${f(x)}" cy="${f(y + r * 0.55)}" rx="${f(r * 0.85)}" ry="${f(r * 1.1)}" fill="#f6f2ea" fill-opacity="0.82"/>` +
    `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y + r * 0.2)}" rx="${f(r * 0.25)}" ry="${f(r * 0.3)}" fill="#fff" fill-opacity="0.85"/>`
  );
}

/**
 * Lo que queda escurriendo del pene después de venirse, según hacia dónde apunta (la gravedad es
 * siempre hacia abajo de la pantalla):
 * - apuntando hacia arriba: baja por la parte de abajo del tronco hacia la base y se junta ahí;
 * - de lado: cuelga un hilo de la punta que se estira y termina en gota;
 * - hacia abajo: gotea directo de la punta, más largo.
 * Siempre queda una gotita en la punta. `cuanto` (0 a 1) es cuánto lleva escurriendo.
 */
export function escurridoDe(punta: P2, raiz: P2, k: number, cuanto: number): string {
  const c = Math.max(0, Math.min(1, cuanto));
  if (c <= 0) return '';
  const dx = punta[0] - raiz[0], dy = punta[1] - raiz[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  let out = '';
  if (uy < -0.25 && L > 8 * k) {
    // apunta hacia arriba: corre por el lado de abajo del tronco, de la punta hacia la base
    // el lado del tronco que queda hacia abajo de la pantalla
    const [ox, oy] = ux >= 0 ? [-uy, ux] : [uy, -ux];
    const r = 3.6 * k, largo = L * 0.8 * c, N = 14;
    const pts: { x: number; y: number; w: number }[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N, d = t * largo;
      const pegado = r * (0.55 + 0.1 * Math.sin(t * 7));
      pts.push({ x: punta[0] - ux * d + ox * pegado, y: punta[1] - uy * d + oy * pegado, w: k * (1.7 - 0.5 * t + 0.25 * Math.sin(t * 9)) });
    }
    out += hiloLeche(pts);
    const e = pts[pts.length - 1];
    // donde se junta, cuelga un poco
    const cuelga = 3 * k * c;
    out += hiloLeche([{ x: e.x, y: e.y, w: 1.4 * k }, { x: e.x + 0.1 * k, y: e.y + cuelga * 0.6, w: 0.9 * k }, { x: e.x, y: e.y + cuelga, w: 1.1 * k }]) + gotaLeche(e.x, e.y + cuelga, 1.4 * k);
  } else {
    // de lado o hacia abajo: cuelga de la punta; mientras más hacia abajo, más largo y más gordo
    const abajo = Math.max(0, uy);
    const largo = k * (3 + 9 * c) * (1 + abajo * 0.8);
    const N = 10, pts: { x: number; y: number; w: number }[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N;
      // sale un poco en la dirección del pene y luego cae derecho
      const sale = (1 - (1 - t) ** 2) * 1.2 * k * (1 - abajo);
      // se adelgaza en medio (se estira) y se engorda abajo
      const w = k * (1.5 - 0.8 * Math.sin(Math.PI * t) * c + 0.3 * t);
      pts.push({ x: punta[0] + ux * sale + Math.sin(t * 3) * 0.15 * k, y: punta[1] + Math.max(0, uy) * sale + t * largo, w });
    }
    out += hiloLeche(pts);
    const e = pts[pts.length - 1];
    out += gotaLeche(e.x, e.y, k * (1.2 + 0.5 * c));
  }
  // la gotita que queda en la punta
  out += gotaLeche(punta[0] + ux * 0.4 * k, punta[1] + uy * 0.4 * k - 0.5 * k, 1.1 * k);
  return out;
}
