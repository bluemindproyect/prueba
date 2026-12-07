/**
 * Frases extra para la llamada que pueden llegar de la base de datos (tabla `contenido`,
 * filas con `datos.minijuego = 'llamada2'`). Se suman a las que ya trae el juego.
 * Si no hay sesión o no hay conexión, todo sigue funcionando con las frases incluidas.
 */

export interface ContenidoRow {
  tipo: string;
  texto: string;
  datos: Record<string, unknown>;
  condiciones: Record<string, unknown>;
  peso?: number;
}

export type Tono = 'calma' | 'evade' | 'tiembla' | 'verdad' | 'choca';

export interface Opcion {
  tono: Tono;
  /** lo que afirma sobre dónde está (solo en las primeras preguntas) */
  hecho: string;
  texto: string;
}

export interface Pregunta {
  id: string;
  texto: string;
  tema: string;
  /** solo sale si antes dijiste estar en este lugar */
  requiere?: string;
  /** `inicio`: solo para abrir la llamada */
  etapa?: string;
  opciones: Opcion[];
}

export interface PoolLlamada {
  preguntas: Pregunta[];
  quefue: Pregunta[];
  reacciones: Record<string, string[]>;
  comentarios: Record<string, string[]>;
  oyo: Record<string, string[]>;
  imagina: Record<string, string[]>;
  pobrecito: Record<string, string[]>;
  ritmo: Record<string, string[]>;
  despedida: Record<string, string[]>;
}

const vacio = (): PoolLlamada => ({
  preguntas: [],
  quefue: [],
  reacciones: {},
  comentarios: {},
  oyo: {},
  imagina: {},
  pobrecito: {},
  ritmo: {},
  despedida: {},
});

let pool: PoolLlamada = vacio();

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const push = (map: Record<string, string[]>, key: string, text: string): void => {
  (map[key] ??= []).push(text);
};

function parseOpciones(raw: unknown): Opcion[] {
  if (!Array.isArray(raw)) return [];
  const out: Opcion[] = [];
  for (const item of raw) {
    const [tono, hecho, ...rest] = String(item).split('|');
    const texto = rest.join('|').trim();
    if (!texto || !['calma', 'evade', 'tiembla', 'verdad', 'choca'].includes(tono)) continue;
    out.push({ tono: tono as Tono, hecho: hecho.trim(), texto });
  }
  return out;
}

/** Reemplaza lo cargado antes por lo que llega ahora. Devuelve cuántas frases entraron. */
export function cargarContenido(rows: readonly ContenidoRow[]): number {
  const L = vacio();
  let n = 0;
  for (const row of rows) {
    const text = str(row.texto).trim();
    const cond = row.condiciones ?? {};
    const datos = row.datos ?? {};
    if (!text || row.tipo !== 'minijuego' || datos.minijuego !== 'llamada2') continue;
    const clase = str(datos.clase);
    if (clase === 'pregunta' || clase === 'quefue') {
      const opciones = parseOpciones(datos.opciones);
      if (opciones.length < 2) continue;
      const lista = clase === 'pregunta' ? L.preguntas : L.quefue;
      lista.push({
        id: `${clase}-${lista.length}-${text.slice(0, 12)}`,
        texto: text,
        tema: str(cond.tema),
        requiere: str(cond.requiere) || undefined,
        etapa: str(cond.etapa) || undefined,
        opciones,
      });
      n++;
      continue;
    }
    const map: Record<string, [Record<string, string[]>, string]> = {
      reaccion: [L.reacciones, str(cond.tono)],
      comentario: [L.comentarios, String(cond.nivel ?? '')],
      oyo: [L.oyo, str(cond.fuerza)],
      imagina: [L.imagina, str(cond.sosp)],
      pobrecito: [L.pobrecito, str(cond.hum)],
      ritmo: [L.ritmo, str(cond.ritmo)],
      despedida: [L.despedida, `${str(cond.quien)}-${str(cond.animo)}`],
    };
    const target = map[clase];
    if (target && target[1]) {
      push(target[0], target[1], text);
      n++;
    }
  }
  pool = L;
  return n;
}

/** Une lo que trae el juego con lo que llegó de la base de datos. */
export const mezcla = (fijo: readonly string[], extra: readonly string[] | undefined): readonly string[] =>
  extra && extra.length ? [...fijo, ...extra] : fijo;

export const poolLlamada = (): PoolLlamada => pool;
