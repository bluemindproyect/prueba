import { CACHADA, CONFESION, REGLAS, RESPUESTAS, RUEGO, SALIDAS } from '../datos/frases-cuando-te-cacha';
import type { Respuesta, Salida } from '../datos/frases-cuando-te-cacha';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { esconditeDe } from '../escenario/escenario-cuartos-medidas';
import { avanzar, etapaDe, fmt, lugarPorId, minutoTotal, personas, presentes } from './reacciones-del-mundo';
import type { Aviso, Estado, Regla } from './reacciones-del-mundo';

/**
 * Cuando Daniel te cacha: pasa en el mismo cuarto y con los demás ahí.
 *   cachada    → tus cuatro respuestas («Cierra la puerta, amor»…)
 *   confesion  → escondiste al otro: Daniel se confiesa y tú ves cómo sacarlo
 *   ruega      → ya está muy roto: le pones reglas, y las acepta o truena
 * Lógica pura sobre el `Estado`, sin React. Los textos están en `datos/frases-cuando-te-cacha.ts`.
 */

type Rng = () => number;

const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
const log = (e: Estado, t: string): string[] => [t, ...e.log].slice(0, 40);
const claves = <K extends string>(o: Record<K, unknown>): K[] => Object.keys(o) as K[];

/** Minutos que se queda en el cuarto después de cacharte. */
const SE_QUEDA = 30;
/** Minutos que pasa en casa de su amigo cuando truena. */
const SE_LARGA = 600;
/** Quiebre desde el que ya te ruega. */
const RUEGA_DESDE = 45;

/** Daniel va a un lugar y se queda ahí un rato, aunque su rutina diga otra cosa. */
const mandarlo = (e: Estado, lugar: string, minutos: number, hace: string): Estado => ({ ...e, elVa: { lugar, hasta: minutoTotal(e) + minutos, hace } });

/** Cuánto más le duele: de 1 (no esperaba nada) a 2 (había vuelto a confiar del todo). */
export const golpe = (e: Pick<Estado, 'esperanza'>): number => 1 + clamp(e.esperanza) / 100;

/** Qué hacen los demás que están en el cuarto. */
function mirones(e: Estado, con: string): string {
  const [a, b] = presentes(e).filter(({ p }) => p.id !== con);
  if (!a) return '';
  return (b ? CACHADA.dosMirones : CACHADA.unMiron).replace('{a}', a.p.nombre).replace('{b}', b?.p.nombre ?? '');
}

/* ---------- te cacha ---------- */

/** Daniel los vio. Queda parado ahí, esperando que digas algo. */
export function cachar(e: Estado, p: Persona): Estado {
  const aviso: Aviso = {
    tipo: 'cachada',
    con: p.id,
    texto: fmt(CACHADA.texto, e, { p }) + mirones(e, p.id),
    opciones: claves(RESPUESTAS).map((id) => ({ id, texto: fmt(RESPUESTAS[id].opcion, e, { p }) })),
  };
  return { ...mandarlo(e, e.lugar, SE_QUEDA, CACHADA.hace), teVio: e.teVio + 1, esperanza: 0, aviso };
}

const EFECTO: Record<Respuesta, { quiebre: number; sat: number; sospecha?: number; tierno?: number; esperanza?: number }> = {
  perdon: { quiebre: 2, sat: 2, sospecha: -15, tierno: 15, esperanza: 15 },
  burla: { quiebre: 8, sat: 8 },
  comparar: { quiebre: 11, sat: 10 },
  puerta: { quiebre: 14, sat: 14 },
};

function contestarCachada(e: Estado, id: string, p: Persona): Estado {
  const cual: Respuesta = id in RESPUESTAS ? (id as Respuesta) : 'perdon';
  const x = EFECTO[cual];
  const t = fmt(RESPUESTAS[cual].pasa, e, { p });
  let s: Estado = {
    ...e,
    aviso: null,
    quiebre: clamp(e.quiebre + x.quiebre),
    sat: e.sat + x.sat,
    satCiclo: e.satCiclo + x.sat,
    sospecha: clamp(e.sospecha + (x.sospecha ?? 0)),
    tierno: clamp(e.tierno + (x.tierno ?? 0)),
    esperanza: clamp(e.esperanza + (x.esperanza ?? 0)),
  };
  s = avanzar(s, 5);
  s = { ...s, aviso: null, ultima: t, log: log(s, t) };
  return s.quiebre >= RUEGA_DESDE ? ponerReglas(s, t + RUEGO.alRato) : s;
}

/* ---------- escondiste al otro ---------- */

/** Daniel no lo vio: se sienta y se confiesa, con el otro oyendo desde su escondite. */
export function confesar(e: Estado, p: Persona): Estado {
  const donde = esconditeDe(lugarPorId(e.ciclo, e.lugar).escena).nombre;
  const aviso: Aviso = {
    tipo: 'confesion',
    con: p.id,
    texto: fmt(CONFESION.texto, e, { p }).replace('{donde}', donde),
    opciones: claves(SALIDAS).map((id) => ({ id, texto: fmt(SALIDAS[id].opcion, e, { p }) })),
  };
  return { ...mandarlo(e, e.lugar, SE_QUEDA, CONFESION.hace), aviso };
}

/** Qué tan seguido sale bien cada salida, y qué le deja a él. */
const SACAR: Record<Salida, { sale: number; aplica: (s: Estado) => Estado }> = {
  agua: { sale: 0.75, aplica: (s) => s },
  abrazar: { sale: 0.65, aplica: (s) => ({ ...s, tierno: clamp(s.tierno + 15), esperanza: clamp(s.esperanza + 15), sospecha: clamp(s.sospecha - 6) }) },
  frio: { sale: 0.85, aplica: (s) => ({ ...s, quiebre: clamp(s.quiebre + 6), esperanza: clamp(s.esperanza - 20) }) },
};

function sacarlo(e: Estado, id: string, p: Persona, rng: Rng): Estado {
  const cual: Salida = id in SALIDAS ? (id as Salida) : 'agua';
  if (rng() >= SACAR[cual].sale - e.sospecha / 300) {
    const t = fmt(CONFESION.falla, e, { p });
    return cachar({ ...e, quiebre: clamp(e.quiebre + 14 * golpe(e)), sospecha: Math.max(e.sospecha, 90), sabe: [...e.sabe, `Vio salir a ${p.nombre} de su escondite`].slice(-12), ultima: t, log: log(e, t) }, p);
  }
  // El que carga culpa o miedo se enfría; los demás se la pasan bien.
  const conCulpa = p.rasgo === 'culpa' || p.rasgo === 'miedo';
  const t = fmt(SALIDAS[cual].pasa + (conCulpa ? CONFESION.conCulpa : CONFESION.conBurla), e, { p });
  let s = SACAR[cual].aplica(e);
  s = { ...s, sat: s.sat + 6, satCiclo: s.satCiclo + 6, interes: { ...s.interes, [p.id]: clamp((s.interes[p.id] ?? 0) + (conCulpa ? -15 : 8), 0, 130) } };
  s = avanzar(s, 5);
  // Si lo corriste, se va del cuarto; si no, se queda contigo.
  return { ...s, aviso: null, elVa: cual === 'frio' ? null : s.elVa, ultima: t, log: log(s, t) };
}

/* ---------- tus reglas ---------- */

const faltan = (e: Estado): Regla[] => claves(REGLAS).filter((r) => !e.reglas.includes(r));

/** Ya te vio y todavía queda alguna regla por ponerle. */
export const puedeReglas = (e: Estado): boolean => e.teVio > 0 && faltan(e).length > 0;

export function ponerReglas(e: Estado, texto = fmt(RUEGO.texto, e)): Estado {
  if (!puedeReglas(e)) return e;
  return { ...e, aviso: { tipo: 'ruega', texto, opciones: [...faltan(e).map((r) => ({ id: r, texto: REGLAS[r].opcion })), { id: 'nada', texto: RUEGO.nada }] } };
}

function contestarRuego(e: Estado, id: string, rng: Rng): Estado {
  if (!(id in REGLAS)) {
    const t = fmt(RUEGO.pasaNada, e);
    return { ...e, aviso: null, quiebre: clamp(e.quiebre + 4), ultima: t, log: log(e, t) };
  }
  const regla = id as Regla;
  // Mientras más roto, más acepta; con rabia o con muchas reglas encima, es más fácil que truene.
  const acepta = clamp(0.5 + e.quiebre / 250 - (etapaDe(e) === 3 ? 0.2 : 0) - e.reglas.length * 0.08, 0.2, 0.9);
  if (rng() < acepta) {
    const t = fmt(REGLAS[regla].pasa, e);
    return { ...e, aviso: null, reglas: [...e.reglas, regla], quiebre: clamp(e.quiebre + 4), sat: e.sat + 8, satCiclo: e.satCiclo + 8, ultima: t, log: log(e, t) };
  }
  const t = fmt(RUEGO.truena, e);
  return { ...mandarlo(e, 'amigo-dormitorio', SE_LARGA, fmt(RUEGO.haceTruena, e)), aviso: null, reglas: [], esperanza: 0, quiebre: clamp(e.quiebre + 6), ultima: t, log: log(e, t) };
}

/* ---------- tu respuesta ---------- */

/** La cara de Daniel en cada uno de estos avisos. */
const CARA: Partial<Record<Aviso['tipo'], string>> = { cachada: 'devastado', confesion: 'lloriqueo', ruega: 'sollozo' };
export const caraCachada = (a: Aviso | null): string | null => (a ? (CARA[a.tipo] ?? null) : null);
export const esDeCachada = (a: Aviso | null): boolean => caraCachada(a) !== null;

export function responderCachada(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const a = e.aviso;
  if (!a) return e;
  if (a.tipo === 'ruega') return contestarRuego(e, id, rng);
  const p = personas(e.ciclo).find((x) => x.id === a.con);
  if (!p) return { ...e, aviso: null };
  return a.tipo === 'confesion' ? sacarlo(e, id, p, rng) : contestarCachada(e, id, p);
}
