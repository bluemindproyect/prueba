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
 * De lado, con la raíz en (0, 0) y la punta hacia +x; el lomo hacia -y. `grueso` es el diámetro del
 * tronco. Más ancha en la raíz, se angosta antes de la corona; el glande es más ancho que el tronco,
 * con su borde, su abertura y su brillo. Con `huevos` dibuja los huevos colgando bajo la raíz.
 * `prepucio` (0 a 1) es cuánto del glande tapa la piel: floja lo cubre casi todo, dura nada.
 */
export function vergaDeLado(largo: number, grueso: number, piel: string, borde: string, huevos = true, prepucio = 0): string {
  const r = grueso / 2;
  const cab = Math.min(largo * 0.24, grueso * 1.25); // largo del glande
  const xc = largo - cab; // la corona
  const tronco =
    `M0 ${f(-r * 1.14)} C${f(largo * 0.18)} ${f(-r * 1.02)} ${f(xc * 0.5)} ${f(-r * 1.06)} ${f(xc * 0.76)} ${f(-r * 0.98)} ` +
    `C${f(xc * 0.9)} ${f(-r * 0.94)} ${f(xc * 0.97)} ${f(-r * 0.86)} ${f(xc)} ${f(-r * 0.86)} ` +
    `L${f(xc)} ${f(r * 0.86)} C${f(xc * 0.97)} ${f(r * 0.9)} ${f(xc * 0.9)} ${f(r * 0.98)} ${f(xc * 0.76)} ${f(r * 1.0)} ` +
    `C${f(xc * 0.5)} ${f(r * 1.08)} ${f(largo * 0.18)} ${f(r * 1.02)} 0 ${f(r * 1.14)} Z`;
  // la panza del tronco, más oscura, y la línea que corre por abajo hasta el frenillo
  const panza =
    `M0 ${f(r * 0.42)} C${f(largo * 0.3)} ${f(r * 0.56)} ${f(xc * 0.65)} ${f(r * 0.5)} ${f(xc)} ${f(r * 0.4)} ` +
    `L${f(xc)} ${f(r * 0.86)} C${f(xc * 0.9)} ${f(r * 0.98)} ${f(xc * 0.5)} ${f(r * 1.08)} 0 ${f(r * 1.14)} Z`;
  const rafe = `M${f(largo * 0.04)} ${f(r * 0.78)} C${f(largo * 0.35)} ${f(r * 0.86)} ${f(xc * 0.75)} ${f(r * 0.8)} ${f(xc + cab * 0.15)} ${f(r * 0.62)}`;
  const glande =
    `M${f(xc - cab * 0.12)} ${f(-r * 1.08)} C${f(xc + cab * 0.55)} ${f(-r * 1.22)} ${f(largo)} ${f(-r * 0.62)} ${f(largo)} 0 ` +
    `C${f(largo)} ${f(r * 0.62)} ${f(xc + cab * 0.55)} ${f(r * 1.22)} ${f(xc - cab * 0.12)} ${f(r * 1.08)} ` +
    `C${f(xc + cab * 0.12)} ${f(r * 0.4)} ${f(xc + cab * 0.12)} ${f(-r * 0.4)} ${f(xc - cab * 0.12)} ${f(-r * 1.08)} Z`;
  // dos venas: una larga que serpentea por el lomo y una rama más corta
  const vena = `M${f(largo * 0.06)} ${f(-r * 0.3)} C${f(largo * 0.25)} ${f(-r * 0.78)} ${f(largo * 0.4)} ${f(r * 0.05)} ${f(largo * 0.55)} ${f(-r * 0.5)} S${f(xc * 0.9)} ${f(-r * 0.2)} ${f(xc - 1)} ${f(-r * 0.55)}`;
  const rama = `M${f(largo * 0.33)} ${f(-r * 0.32)} C${f(largo * 0.4)} ${f(r * 0.2)} ${f(largo * 0.48)} ${f(r * 0.05)} ${f(xc * 0.72)} ${f(r * 0.3)}`;
  const brillo = `M${f(largo * 0.1)} ${f(-r * 0.66)} C${f(largo * 0.35)} ${f(-r * 0.74)} ${f(xc * 0.6)} ${f(-r * 0.7)} ${f(xc * 0.88)} ${f(-r * 0.62)}`;
  const glandeColor = colorGlande(piel);
  const anchoVena = Math.max(0.5, r * 0.15);
  const bolsa = huevos
    ? `<ellipse cx="${f(-r * 0.2)}" cy="${f(r * 1.7)}" rx="${f(r * 1.25)}" ry="${f(r * 1.05)}" fill="${mezclar(piel, '#7a4a44', 0.18)}" stroke="${borde}" stroke-width="0.8"/>` +
      `<path d="M${f(-r * 0.2)} ${f(r * 0.9)} L${f(-r * 0.2)} ${f(r * 2.5)}" stroke="${borde}" stroke-width="0.6" opacity="0.6"/>`
    : '';
  // la piel que cubre el glande cuando no está dura: una funda con la orilla arrugada
  const p = Math.max(0, Math.min(1, prepucio));
  const hasta = xc + cab * 0.95 * p;
  const funda = p > 0.04
    ? `<path d="M${f(xc - 1)} ${f(-r * 0.92)} C${f(xc + cab * 0.4 * p)} ${f(-r * 1.0)} ${f(hasta - cab * 0.15)} ${f(-r * 0.86)} ${f(hasta)} ${f(-r * 0.52)} ` +
      `C${f(hasta + cab * 0.14)} ${f(-r * 0.22)} ${f(hasta + cab * 0.14)} ${f(r * 0.22)} ${f(hasta)} ${f(r * 0.52)} ` +
      `C${f(hasta - cab * 0.15)} ${f(r * 0.86)} ${f(xc + cab * 0.4 * p)} ${f(r * 1.0)} ${f(xc - 1)} ${f(r * 0.92)} Z" fill="${piel}" stroke="${borde}" stroke-width="0.8" stroke-linejoin="round"/>` +
      // las arrugas de la orilla y, si lo tapa todo, la abertura asomando
      `<path d="M${f(hasta - cab * 0.12)} ${f(-r * 0.42)} q${f(-cab * 0.1)} ${f(r * 0.2)} ${f(-cab * 0.02)} ${f(r * 0.4)} M${f(hasta - cab * 0.16)} ${f(r * 0.1)} q${f(-cab * 0.08)} ${f(r * 0.18)} 0 ${f(r * 0.34)}" fill="none" stroke="${borde}" stroke-width="0.5" opacity="0.5"/>` +
      (p > 0.6 ? `<ellipse cx="${f(hasta + cab * 0.08)}" cy="0" rx="${f(Math.max(0.5, cab * 0.05))}" ry="${f(r * 0.2)}" fill="${mezclar(glandeColor, '#5a2030', 0.3)}"/>` : '')
    : '';
  return (
    bolsa +
    `<path d="${tronco}" fill="${piel}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="${panza}" fill="${mezclar(piel, '#5a3030', 0.3)}" fill-opacity="0.45"/>` +
    `<path d="${rafe}" fill="none" stroke="${mezclar(piel, '#5a3030', 0.4)}" stroke-width="${f(Math.max(0.4, r * 0.1))}" stroke-linecap="round" opacity="0.6"/>` +
    `<path d="${vena}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.38)}" stroke-width="${f(anchoVena)}" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="${rama}" fill="none" stroke="${mezclar(piel, '#6a4a6a', 0.32)}" stroke-width="${f(anchoVena * 0.75)}" stroke-linecap="round" opacity="0.65"/>` +
    `<path d="${brillo}" fill="none" stroke="#fff" stroke-opacity="0.32" stroke-width="${f(Math.max(0.6, r * 0.24))}" stroke-linecap="round"/>` +
    `<path d="${glande}" fill="${glandeColor}" stroke="${borde}" stroke-width="0.9" stroke-linejoin="round"/>` +
    // la orilla de la corona, más oscura, y el brillo del glande
    `<path d="M${f(xc - cab * 0.12)} ${f(-r * 1.08)} C${f(xc + cab * 0.12)} ${f(-r * 0.4)} ${f(xc + cab * 0.12)} ${f(r * 0.4)} ${f(xc - cab * 0.12)} ${f(r * 1.08)}" fill="none" stroke="${mezclar(glandeColor, '#5a2030', 0.45)}" stroke-width="${f(Math.max(0.6, r * 0.16))}" stroke-linecap="round" opacity="0.7"/>` +
    `<ellipse cx="${f(xc + cab * 0.5)}" cy="${f(-r * 0.55)}" rx="${f(cab * 0.22)}" ry="${f(r * 0.18)}" fill="#fff" fill-opacity="0.38"/>` +
    `<path d="M${f(largo - cab * 0.08)} ${f(-r * 0.22)} Q${f(largo - cab * 0.2)} 0 ${f(largo - cab * 0.08)} ${f(r * 0.22)}" stroke="${mezclar(glandeColor, '#5a2030', 0.5)}" stroke-width="0.8" fill="none" stroke-linecap="round"/>` +
    funda
  );
}

/**
 * La verga en el cuerpo, ya proyectada en la escena: de `raiz` a `punta`. `ereccion` de 0 a 1:
 * floja es más corta, más delgada y con el glande tapado. El lomo siempre queda del lado de la
 * panza de él. Si apunta hacia la cámara (casi sin largo en pantalla) se ve el glande de frente.
 */
export function vergaEnCuerpo(raiz: P2, punta: P2, grueso: number, piel: string, borde: string, ereccion: number): string {
  const e = Math.max(0, Math.min(1, ereccion));
  const dx = punta[0] - raiz[0], dy = punta[1] - raiz[1];
  const L0 = Math.hypot(dx, dy);
  const g = grueso * (0.94 + 0.06 * e);
  const largo = L0 * (0.62 + 0.38 * e);
  const prep = Math.max(0, 1 - e * 1.6);
  if (largo < g * 1.35) {
    // de frente: el tronco es un círculo y encima el glande con su abertura
    const k = largo / (L0 || 1);
    const cx = raiz[0] + dx * k, cy = raiz[1] + dy * k, r = g / 2;
    const glandeColor = colorGlande(piel);
    return (
      `<ellipse cx="${f((raiz[0] + cx) / 2)}" cy="${f((raiz[1] + cy) / 2)}" rx="${f(r * 1.08)}" ry="${f(r * 1.08)}" fill="${piel}" stroke="${borde}" stroke-width="0.9"/>` +
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.02)}" fill="${prep > 0.5 ? piel : glandeColor}" stroke="${borde}" stroke-width="0.9"/>` +
      (prep > 0.5 ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.4)}" fill="${glandeColor}" stroke="${borde}" stroke-width="0.6"/>` : '') +
      `<ellipse cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.4)}" rx="${f(r * 0.3)}" ry="${f(r * 0.18)}" fill="#fff" fill-opacity="0.35"/>` +
      `<path d="M${f(cx)} ${f(cy - r * 0.28)} L${f(cx)} ${f(cy + r * 0.28)}" stroke="${mezclar(glandeColor, '#5a2030', 0.55)}" stroke-width="0.9" stroke-linecap="round"/>`
    );
  }
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  // que el lomo quede arriba (hacia la panza) aunque apunte a la izquierda
  const voltear = dx < -0.01 ? ' scale(1 -1)' : '';
  return `<g transform="translate(${f(raiz[0])} ${f(raiz[1])}) rotate(${f(ang)})${voltear}">${vergaDeLado(largo, g, piel, borde, false, prep)}</g>`;
}

/**
 * Los huevos colgando bajo la raíz: dos bolas dentro de la bolsa (una cuelga un poco más), la costura
 * al centro y unas arrugas. `centro` es dónde cuelgan, `lado` el vector de la cadera derecha en la
 * escena (de perfil casi se enciman; de frente se ven los dos), `r` el radio de cada uno.
 */
export function huevosEnCuerpo(centro: P2, lado: P2, r: number, piel: string, borde: string): string {
  const bolsa = mezclar(piel, '#7a4a44', 0.2);
  const sombra = mezclar(piel, '#4a2a2a', 0.35);
  const frente = Math.min(1, Math.hypot(lado[0], lado[1]));
  const bola = (s: number, baja: number): string => {
    const x = centro[0] + lado[0] * r * 0.62 * s, y = centro[1] + lado[1] * r * 0.62 * s + r * (0.35 + baja);
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.72)}" ry="${f(r * 0.86)}" fill="${bolsa}" stroke="${borde}" stroke-width="0.9"/>` +
      `<path d="M${f(x - r * 0.45)} ${f(y + r * 0.35)} Q${f(x)} ${f(y + r * 0.85)} ${f(x + r * 0.45)} ${f(y + r * 0.35)}" fill="none" stroke="${sombra}" stroke-width="${f(r * 0.28)}" stroke-linecap="round" opacity="0.35"/>`;
  };
  // atrás la que cuelga más; el cuello de la bolsa sale de la raíz
  return (
    `<ellipse cx="${f(centro[0])}" cy="${f(centro[1] + r * 0.05)}" rx="${f(r * 0.7)}" ry="${f(r * 0.55)}" fill="${bolsa}"/>` +
    bola(-1, 0.18) +
    bola(1, 0) +
    `<path d="M${f(centro[0])} ${f(centro[1] - r * 0.1)} C${f(centro[0] - r * 0.08)} ${f(centro[1] + r * 0.5)} ${f(centro[0] + r * 0.08)} ${f(centro[1] + r * 0.9)} ${f(centro[0])} ${f(centro[1] + r * 1.35)}" fill="none" stroke="${borde}" stroke-width="0.6" opacity="${f(0.55 * frente)}"/>` +
    [-0.5, -0.15, 0.25].map((o) => `<path d="M${f(centro[0] + r * o)} ${f(centro[1] + r * 0.45)} q${f(r * 0.12)} ${f(r * 0.18)} ${f(r * 0.04)} ${f(r * 0.38)}" fill="none" stroke="${borde}" stroke-width="0.45" opacity="0.4"/>`).join('')
  );
}

/**
 * El vello encima de la raíz: un triángulo suave del color de su pelo (`contorno`, ancho arriba y con
 * la punta en la raíz) y pelitos cortos y rizados en `puntos`. Todo ya proyectado; `k` es su escala.
 */
export function velloPubico(contorno: readonly P2[], puntos: readonly P2[], color: string, k: number): string {
  const forma = contorno.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
  const pelitos = puntos
    .map(([x, y], i) => {
      const s = i % 2 ? 1 : -1;
      const a = k * (1.2 + ((i * 7) % 5) * 0.22);
      return `M${f(x)} ${f(y)} q${f(s * a * 0.6)} ${f(-a * 0.3)} ${f(s * a * 0.25)} ${f(-a * 0.8)} q${f(-s * a * 0.3)} ${f(-a * 0.3)} ${f(s * a * 0.1)} ${f(-a * 0.6)}`;
    })
    .join(' ');
  return `<path d="M${forma}Z" fill="${color}" fill-opacity="0.32" stroke="${color}" stroke-opacity="0.22" stroke-width="${f(2.4 * k)}" stroke-linejoin="round"/>` +
    `<path d="${pelitos}" fill="none" stroke="${color}" stroke-width="${f(0.42 * k)}" stroke-linecap="round" opacity="0.6"/>`;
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

/**
 * La verga entrando en su boca, de perfil: curvada hacia arriba, con el tronco que se angosta, el
 * glande rosado con su corona y el brillo de la saliva. De `raiz` a `punta`; lo que pasó de `boca`
 * ya está adentro y no se ve. Los labios de ella la abrazan por arriba y por abajo, y detrás se ve
 * el hueco oscuro de la boca abierta. Se pinta encima de los dos cuerpos.
 */
export function troncoEnBoca(raiz: P2, punta: P2, boca: P2, grueso: number, piel: string, borde: string, labios: string, uid: string): string {
  const dx = punta[0] - raiz[0], dy = punta[1] - raiz[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  // la normal que mira hacia arriba: hacia allá se curva (el lomo)
  let nx = -uy, ny = ux;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const r = grueso / 2, curva = L * 0.11;
  const cx = (raiz[0] + punta[0]) / 2 + nx * curva * 2, cy = (raiz[1] + punta[1]) / 2 + ny * curva * 2;
  const eje = (t: number): { p: P2; n: P2 } => {
    const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t;
    const tx = 2 * (1 - t) * (cx - raiz[0]) + 2 * t * (punta[0] - cx), ty = 2 * (1 - t) * (cy - raiz[1]) + 2 * t * (punta[1] - cy), tl = Math.hypot(tx, ty) || 1;
    let mx = -ty / tl, my = tx / tl;
    if (mx * nx + my * ny < 0) { mx = -mx; my = -my; }
    return { p: [a * raiz[0] + b * cx + c * punta[0], a * raiz[1] + b * cy + c * punta[1]], n: [mx, my] };
  };
  const cab = Math.min(0.3, (grueso * 1.2) / L); // lo que mide el glande, de 0 a 1
  const tc = 1 - cab;
  // el ancho a lo largo: gruesa en la raíz, se angosta antes de la corona
  const anchoTronco = (t: number): number => r * (1.14 - 0.26 * (Math.max(0, t) / tc) ** 1.6);
  const anchoGlande = (t: number): number => {
    const u = Math.max(0, Math.min(1, (t - tc) / cab));
    return r * 1.2 * Math.sqrt(Math.max(0, 1 - u ** 2.4)) * (0.9 + 0.1 * Math.min(1, u * 5));
  };
  const lado = (t0: number, t1: number, ancho: (t: number) => number, pasos: number): string => {
    const arriba: string[] = [], abajo: string[] = [];
    for (let i = 0; i <= pasos; i++) {
      const t = t0 + ((t1 - t0) * i) / pasos, e = eje(t), w = ancho(t);
      arriba.push(`${f(e.p[0] + e.n[0] * w)} ${f(e.p[1] + e.n[1] * w)}`);
      abajo.unshift(`${f(e.p[0] - e.n[0] * w * 0.94)} ${f(e.p[1] - e.n[1] * w * 0.94)}`);
    }
    return `M${arriba.join('L')}L${abajo.join('L')}Z`;
  };
  const linea = (t0: number, t1: number, k: number, pasos = 8): string => {
    const pts: string[] = [];
    for (let i = 0; i <= pasos; i++) {
      const t = t0 + ((t1 - t0) * i) / pasos, e = eje(t), w = (t < tc ? anchoTronco(t) : anchoGlande(t)) * k;
      pts.push(`${f(e.p[0] + e.n[0] * w)} ${f(e.p[1] + e.n[1] * w)}`);
    }
    return `M${pts.join('L')}`;
  };
  // dónde la toman los labios, sobre la curva
  const tb = Math.max(0.05, Math.min(1, ((boca[0] - raiz[0]) * ux + (boca[1] - raiz[1]) * uy) / L));
  const B = eje(tb), wB = tb < tc ? anchoTronco(tb) : anchoGlande(tb);
  const ang = (Math.atan2(uy, ux) * 180) / Math.PI;
  // solo se ve de la raíz a los labios (y un pelito más, que tapa el labio)
  const q = (a: number, b: number): string => `${f(B.p[0] + ux * a + nx * b)} ${f(B.p[1] + uy * a + ny * b)}`;
  const m = grueso * 0.14, lejos = L * 3;
  const recorte = `<clipPath id="tb${uid}"><path d="M${q(m, -lejos)}L${q(m, lejos)}L${q(-lejos, lejos)}L${q(-lejos, -lejos)}Z"/></clipPath>`;
  const rosa = colorGlande(piel), sombra = mezclar(piel, '#7a4a44', 0.22);
  const corona = eje(tc);
  const cuerpo =
    // los huevos, colgando bajo la raíz
    `<ellipse cx="${f(raiz[0] - ux * r * 0.5 - nx * r * 1.7)}" cy="${f(raiz[1] - uy * r * 0.5 - ny * r * 1.7 + r * 0.5)}" rx="${f(r * 1.2)}" ry="${f(r * 1.45)}" fill="${sombra}" stroke="${borde}" stroke-width="0.8"/>` +
    // el tronco: sin raya en la raíz, para que salga de su cuerpo y no parezca pegado
    `<path d="${lado(-0.06, tc + 0.02, anchoTronco, 10)}" fill="${piel}"/>` +
    `<path d="${linea(0, tc + 0.02, 1)}${linea(0, tc + 0.02, -0.94)}" fill="none" stroke="${borde}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>` +
    // la panza, más oscura, y una vena por el lomo
    `<path d="${linea(0.04, tc - 0.03, -0.6)}" fill="none" stroke="${sombra}" stroke-opacity="0.5" stroke-width="${f(r * 0.5)}" stroke-linecap="round"/>` +
    `<path d="${linea(0.1, tc * 0.8, 0.25, 6)}" fill="none" stroke="${mezclar(piel, '#6a6fa0', 0.3)}" stroke-opacity="0.55" stroke-width="${f(Math.max(0.5, r * 0.16))}" stroke-linecap="round"/>` +
    `<path d="${lado(tc - 0.015, 1, anchoGlande, 9)}" fill="${rosa}" stroke="${mezclar(borde, '#8a3a48', 0.4)}" stroke-width="0.9" stroke-linejoin="round"/>` +
    // la corona y la abertura
    `<path d="M${f(corona.p[0] + corona.n[0] * r * 1.1)} ${f(corona.p[1] + corona.n[1] * r * 1.1)}Q${f(corona.p[0] + ux * r * 0.5)} ${f(corona.p[1] + uy * r * 0.5)} ${f(corona.p[0] - corona.n[0] * r * 1.05)} ${f(corona.p[1] - corona.n[1] * r * 1.05)}" fill="none" stroke="${mezclar(rosa, '#6a2a38', 0.45)}" stroke-width="0.8" stroke-linecap="round"/>` +
    `<path d="${linea(0.985, 1, 0, 1)}" fill="none" stroke="#6a2a38" stroke-opacity="0.7" stroke-width="0.7" stroke-linecap="round"/>` +
    // el brillo de la saliva por el lomo
    `<path d="${linea(0.12, Math.min(tb, 0.97), 0.55)}" fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="${f(r * 0.3)}" stroke-linecap="round"/>`;
  const labio = (s: number): string => {
    const x = B.p[0] + B.n[0] * s * (wB + grueso * 0.1) - ux * grueso * 0.04, y = B.p[1] + B.n[1] * s * (wB + grueso * 0.1) - uy * grueso * 0.04;
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(grueso * 0.34)}" ry="${f(grueso * 0.2)}" transform="rotate(${f(ang)} ${f(x)} ${f(y)})" fill="${labios}" stroke="${mezclar(labios, '#3a1418', 0.4)}" stroke-width="0.5"/>` +
      `<ellipse cx="${f(x - ux * grueso * 0.08 + nx * grueso * 0.04)}" cy="${f(y - uy * grueso * 0.08 + ny * grueso * 0.04)}" rx="${f(grueso * 0.14)}" ry="${f(grueso * 0.05)}" transform="rotate(${f(ang)} ${f(x)} ${f(y)})" fill="#fff" fill-opacity="0.4"/>`;
  };
  return (
    `<defs>${recorte}</defs>` +
    // el hueco de la boca abierta, detrás
    `<ellipse cx="${f(B.p[0] + ux * grueso * 0.2)}" cy="${f(B.p[1] + uy * grueso * 0.2)}" rx="${f(grueso * 0.24)}" ry="${f(wB + grueso * 0.1)}" transform="rotate(${f(ang)} ${f(B.p[0] + ux * grueso * 0.2)} ${f(B.p[1] + uy * grueso * 0.2)})" fill="#3a1418"/>` +
    `<g clip-path="url(#tb${uid})">${cuerpo}</g>` +
    labio(1) + labio(-1)
  );
}
