import { CARA_MANCHADA, LLAMADA_ACTO, PIERNAS } from '../datos/textos-encuentro';
import type { DondeViene } from '../datos/textos-encuentro';
import type { Estado } from './reacciones-del-mundo';
import { elAqui, etapaDe, tramoEl } from './reacciones-del-mundo';
import { registrar } from './tablero';
import { acumular, ahora, anotar, azar } from './sistemas-estado';
import type { Rng } from './sistemas-estado';

/**
 * LO QUE PASA EN EL ENCUENTRO Y LO QUE DEJA
 * =========================================
 * - Dónde se viene él: lo eliges tú cuando ya va a terminar, o lo decide él.
 * - Cada vez es distinta: la segunda sale más, la tercera le cuesta, de la cuarta en adelante en
 *   seco; y entre una y otra necesita una pausa cada vez más larga. Tú, al revés: cada vez más
 *   sensible, tiemblas más y sueltas más.
 * - {n} te llama a la mitad: contestas con el otro adentro o lo dejas sonar.
 * - Después: te tiemblan las piernas un rato y, si te la dejó en la cara, la traes seca.
 * Lógica pura, sin React.
 */

export type { DondeViene };

export interface LlamadaActo {
  /** contestaste (si no, la dejaste sonar) */
  contesto: boolean;
  /** cuántas veces se te oyó algo (un gemido, la cama…) */
  oyo: number;
  /** quién colgó */
  colgo: 'el' | 'ella' | null;
}

/** Lo que el encuentro le pasa al mundo además del final. */
export interface ExtraMomento {
  /** cuántas veces se vino en cada sitio */
  donde: Record<DondeViene, number>;
  veces: number;
  vecesElla: number;
  llamada: LlamadaActo | null;
}

export const DONDE_VACIO: Record<DondeViene, number> = { adentro: 0, boca: 0, cara: 0, tetas: 0, espalda: 0 };

/* ---------- él: cada vez es distinta ---------- */

/** Cuánto le sale en cada vez (1 = lo normal): la segunda más, luego menos, luego casi nada. */
const CANTIDAD = [1, 1.35, 0.6, 0.25, 0.1] as const;
export const cantidadDe = (vez: number): number => CANTIDAD[Math.max(0, Math.min(CANTIDAD.length - 1, vez - 1))];

/** Qué tan abajo se le queda la excitación después de cada vez (más abajo = le cuesta más volver). */
const REARME_MENOS = [0, 8, 20, 32] as const;
export const rearmeMenos = (vez: number): number => REARME_MENOS[Math.max(0, Math.min(REARME_MENOS.length - 1, vez - 1))];

/** Segundos que no le sube nada después de venirse (la pausa): crece con las veces. */
const PAUSA = [0, 2.5, 5, 8] as const;
export const pausaDe = (vez: number): number => PAUSA[Math.max(0, Math.min(PAUSA.length - 1, vez - 1))];

/** Las líneas de él de la segunda vez en adelante: 0 la segunda, 1 la tercera, 2 de la cuarta en adelante. */
export const indiceVeces = (vez: number): number => Math.max(0, Math.min(2, vez - 2));

/** Dónde puede venirse ahorita. Adentro solo si se la está metiendo; en la espalda si estás de espaldas. */
export function opcionesDonde(penetra: boolean, deEspaldas: boolean): DondeViene[] {
  const o: DondeViene[] = [];
  if (penetra) o.push('adentro');
  o.push('boca', 'cara', 'tetas');
  if (deEspaldas) o.push('espalda');
  return o;
}

/** No elegiste: decide él. Si se la está metiendo, casi siempre adentro. */
export function eligeEl(opciones: readonly DondeViene[], rng: Rng = Math.random): DondeViene {
  if (opciones.includes('adentro') && rng() < 0.6) return 'adentro';
  const afuera = opciones.filter((d) => d !== 'adentro');
  return azar(afuera.length ? afuera : (['tetas'] as DondeViene[]), rng);
}

/* ---------- ella: cada vez más sensible ---------- */

/** Cuánto más rápido te sube a ti después de cada vez (hasta la tercera; de ahí ya no más). */
export const sensibleDe = (vecesElla: number): number => 1 + 0.3 * Math.min(3, vecesElla);
/** Dónde se te queda la excitación después de venirte (más arriba cada vez, con tope). */
export const rearmeElla = (vecesElla: number): number => Math.min(58, 35 + 8 * vecesElla);
/** Segundos en que no te sube nada mientras te sacude (crece con las veces). */
export const pausaEllaDe = (vez: number): number => Math.min(5, 2 + vez * 0.6);
/** Cuánto te dura el temblor después de cada vez (segundos de la escena). */
export const temblorDe = (vez: number): number => 2.5 + vez * 1.5;

/* ---------- la llamada ---------- */

/** Qué tan probable es que {n} te llame a la mitad: más si sospecha y si anda peor. 0 si está ahí. */
export function probLlamada(e: Estado): number {
  if (elAqui(e) || tramoEl(e).lugar === 'ninguno') return 0;
  return Math.min(0.85, 0.25 + e.sospecha / 250 + etapaDe(e) * 0.05);
}

/** Cuánto sube tu voz por segundo con lo que está pasando: el acto, el ritmo, lo intenso y si te tapas. */
export function subeVoz(o: { acto: number; ritmo: 'lento' | 'firme' | 'rapido'; intensidad: number; tapada: boolean; quieto: boolean; aprieta: boolean }): number {
  if (o.quieto) return -14;
  const r = o.ritmo === 'lento' ? 0.55 : o.ritmo === 'rapido' ? 1.7 : 1;
  const base = 11 * o.acto * r * (0.4 + o.intensidad / 100) * (o.aprieta ? 1.5 : 1);
  return (o.tapada ? 0.45 : 1) * base - 6;
}

/** Las preguntas que te hace antes de colgar. */
export const PREGUNTAS_LLAMADA = 4;
/** Segundos entre una pregunta y la otra. */
export const CADA_PREGUNTA = 4.6;
/** Cuánto suena antes de que se corte sola. */
export const SUENA = 9;

/* ---------- después ---------- */

/** Cuántos minutos te tiemblan las piernas: más si te viniste varias veces. */
export function minutosTemblor(veces: number, vecesElla: number): number {
  if (vecesElla > 0) return Math.min(60, 12 + (vecesElla - 1) * 12 + Math.max(0, veces - 2) * 4);
  return veces >= 3 ? 8 : 0;
}

export const temblando = (e: Estado): boolean => ahora(e) < e.cuerpo.temblorHasta;
export const minutosQueTiemblan = (e: Estado): number => Math.max(0, e.cuerpo.temblorHasta - ahora(e));

type SitioMancha = 'cara' | 'pecho' | 'espalda';
/** Junta las manchas nuevas con las que ya traías: en el mismo sitio se hace más grande. */
export function sumarManchas(antes: { donde: SitioMancha; fuerza: number }[], nuevas: [SitioMancha, number][]): { donde: SitioMancha; fuerza: number }[] {
  let r = [...antes];
  for (const [donde, veces] of nuevas) {
    if (veces <= 0) continue;
    const ya = r.find((m) => m.donde === donde);
    r = ya ? r.map((m) => (m === ya ? { ...m, fuerza: Math.min(1.6, m.fuerza + 0.3 * veces) } : m)) : [...r, { donde, fuerza: Math.min(1.6, 0.7 + 0.3 * veces) }];
  }
  return r;
}

/** Lo que deja el encuentro con el otro: las manchas, el temblor y lo que pasó con la llamada. */
export function despuesDelMomento(e: Estado, x: ExtraMomento, otro: string, rng: Rng = Math.random): Estado {
  const n = (t: string) => t.replaceAll('{n}', e.nombre);
  const afuera = x.donde.cara + x.donde.tetas + x.donde.espalda;
  const min = minutosTemblor(x.veces, x.vecesElla);
  let s: Estado = {
    ...e,
    cuerpo: {
      ...e.cuerpo,
      manchas: e.cuerpo.manchas + afuera,
      cara: e.cuerpo.cara || x.donde.cara > 0,
      dondeManchas: sumarManchas(e.cuerpo.dondeManchas ?? [], [['cara', x.donde.cara], ['pecho', x.donde.tetas], ['espalda', x.donde.espalda]]),
      adentro: Math.min(100, e.cuerpo.adentro + x.donde.adentro * 35),
      temblorHasta: min > 0 ? Math.max(e.cuerpo.temblorHasta, ahora(e) + min) : e.cuerpo.temblorHasta,
    },
  };
  if (min > 0) s = anotar(s, PIERNAS.nota);
  const l = x.llamada;
  if (!l) return s;
  // En Rabia o en el Quiebre, lo que oye pesa más.
  const peso = 1 + etapaDe(s) * 0.15;
  const t = ahora(s);
  if (!l.contesto) {
    s = acumular(s, { sospecha: Math.round(4 * peso) });
    s = registrar(s, { tipo: 'hora', lugar: s.lugar, hora: t, texto: LLAMADA_ACTO.evidenciaIgnoro });
    return anotar(s, n(LLAMADA_ACTO.notaIgnoro));
  }
  if (l.oyo >= 2) {
    s = acumular(s, { sospecha: Math.round(16 * peso), quiebre: 4 });
    s = registrar(s, { tipo: 'testimonio', lugar: s.lugar, hora: t, texto: LLAMADA_ACTO.evidenciaMucho, persona: otro });
    return anotar(s, n(LLAMADA_ACTO.notaOyoMucho));
  }
  if (l.oyo === 1) {
    s = acumular(s, { sospecha: Math.round(8 * peso) });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: LLAMADA_ACTO.evidenciaOyo });
    return anotar(s, n(LLAMADA_ACTO.notaOyo));
  }
  // No se te oyó nada; colgarle tú deja una dudita.
  if (l.colgo === 'ella' && rng() < 0.6) s = acumular(s, { sospecha: 3 });
  return anotar(s, n(LLAMADA_ACTO.notaBien));
}

/** Él te ve de cerca: lo que traes en la cara o cómo caminas. Devuelve null si no nota nada de esto. */
export function miradaEncuentro(e: Estado): Estado | null {
  const n = (t: string) => t.replaceAll('{n}', e.nombre);
  const vistos = e.cuerpo.vistos;
  const t = ahora(e);
  if (e.cuerpo.cara && !vistos.includes('cara')) {
    let s = acumular({ ...e, cuerpo: { ...e.cuerpo, vistos: [...vistos, 'cara'] } }, { sospecha: 10 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: CARA_MANCHADA.evidencia });
    return anotar(s, n(CARA_MANCHADA.mirada));
  }
  if (temblando(e) && !vistos.includes('piernas')) {
    let s = acumular({ ...e, cuerpo: { ...e.cuerpo, vistos: [...vistos, 'piernas'] } }, { sospecha: 5, intriga: 2 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: PIERNAS.evidencia });
    return anotar(s, n(PIERNAS.mirada));
  }
  return null;
}

/** Las líneas de rastros de abajo. */
export function rastrosEncuentro(e: Estado): string[] {
  const r: string[] = [];
  if (temblando(e)) r.push(PIERNAS.rastro.replaceAll('{m}', String(minutosQueTiemblan(e))));
  if (e.cuerpo.cara) r.push(CARA_MANCHADA.rastro);
  return r;
}
