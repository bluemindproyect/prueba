import type { AccionFuera, LugarFueraId, Papel, PuntoId, Reaccion, SituacionFuera } from './contrato';
import type { Momento } from './condiciones';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { TU_GENTE, circuloDe } from '../datos/datos-lugares-personas-y-tiempos';
import type { Rng } from '../reacciones/sistemas-estado';
import { ahora, ajustar, anotar, clamp, nuevoId } from '../reacciones/sistemas-estado';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { elFuera, etapaDe, lugarPorId, personas, tramoActual, tramoEl } from '../reacciones/reacciones-del-mundo';
import { sembrarRumor } from '../reacciones/rumores';
import { ACCIONES_AFUERA } from '../datos/exterior/acciones-afuera';
import { SITUACIONES_CON_EL } from '../datos/exterior/situaciones-con-el';
import { SITUACIONES_DEL_BARRIO } from '../datos/exterior/situaciones-del-barrio';
import { CAMBIOS, CHISME } from '../datos/exterior/textos-calle';
import { seCumple } from './condiciones';

/**
 * Las reglas de la calle: quién puede andar afuera, qué situación sale, qué puedes hacer y qué
 * cambia en la partida. Une lo de afuera con los números que el juego ya tiene.
 */

export const CALLE = 'fuera-calle';
const SITUACIONES: readonly SituacionFuera[] = [...SITUACIONES_CON_EL, ...SITUACIONES_DEL_BARRIO];
/** cuántas situaciones pasan antes de que una se pueda repetir */
const SIN_REPETIR = 9;
/** minutos de tolerancia en la hora de cada situación */
const HOLGURA = 60;
/** si a esta hora no toca nada, hasta cuántos minutos antes o después se busca otra cosa que pueda pasar */
const HOLGURA_LARGA = 240;
/** las que duran menos que esto dependen de su hora (un saludo, la hora de comer) y no se mueven tanto */
const HORA_ABIERTA = 180;

const SALIDA: Record<string, LugarFueraId> = { casa: 'casa', coche: 'casa', trabajo: 'trabajo', gym: 'gym', hotel: 'hotel', callejon: 'callejon' };
/** A qué parte de la calle sales según de dónde vienes. Lo que queda lejos te deja en la parada. */
export const salidaDe = (e: Estado, lugarId: string): LugarFueraId => SALIDA[lugarPorId(e.ciclo, lugarId).zona] ?? 'parada';

/* ---------- quién anda afuera ---------- */

/** El papel que ya tiene alguien de tu historia, si tiene uno. */
export function papelDe(e: Estado, id: string): Papel | null {
  const i = circuloDe(e.ciclo).findIndex((p) => p.id === id);
  if (i >= 0) return (['hermano', 'amigo', 'companero'] as const)[i] ?? null;
  const k = TU_GENTE.findIndex((p) => p.id === id);
  return (['tuamigo', 'ex'] as const)[k] ?? null;
}
export function personaDe(e: Estado, papel: Papel, otro: Persona | null): Persona | null {
  if (papel === 'otro') return otro;
  return personas(e.ciclo).find((p) => papelDe(e, p.id) === papel) ?? null;
}
const libre = (e: Estado, id: string): boolean => !e.muertos.includes(id) && !e.caidos.some((c) => c.id === id) && !e.presos.some((c) => c.id === id);

/** Con quién te puedes topar hoy si sales sola. Cambia cada cuatro horas. */
export function conocidoEnLaCalle(e: Estado): Persona | null {
  const l = personas(e.ciclo).filter((p) => libre(e, p.id));
  return l.length ? l[(e.dia * 6 + Math.floor(e.reloj / 240)) % l.length] : null;
}

/** Él puede aparecer en la calle: ni encerrado, ni enfermo, ni dormido, ni de viaje. */
export function elPuedeSalir(e: Estado): boolean {
  if (elFuera(e) || e.final || e.encierro?.dentro || e.caidos.some((c) => c.id === 'el')) return false;
  const act = tramoActual(e)?.act;
  return !(act === 'dormir' || act === 'viaje' || act === 'turno' || act === 'hospital' || act === 'encerrado');
}
/** Dónde de la calle está él ahora, si su rutina dice que anda afuera. */
export function elEnLaCalle(e: Estado): PuntoId | null {
  if (!elPuedeSalir(e)) return null;
  const l = tramoEl(e).lugar;
  return l === CALLE ? 'parque.banqueta' : l === 'fuera-tienda' ? 'tienda.banqueta' : null;
}
/** Qué tan fácil es que justo pase por aquí (0 a 1). */
export function chanceDeEl(e: Estado, lugar: LugarFueraId): number {
  if (!elPuedeSalir(e)) return 0;
  const zona = lugarPorId(e.ciclo, tramoEl(e).lugar).zona;
  return (SALIDA[zona] === lugar ? 0.45 : zona === 'fuera' ? 0.3 : 0.12) + e.sospecha / 500;
}

/** Los vecinos que andan afuera a esta hora y lo que hacen. */
export function vecinosDeAhora(e: Estado): { papel: Papel; en: PuntoId; mov: 'barrer' | 'parada' | 'sentarse' | 'esperar' }[] {
  const r = e.reloj, out: ReturnType<typeof vecinosDeAhora> = [];
  if (r > 330 && r < 1290) out.push({ papel: 'vecina', en: 'vecina.banqueta', mov: r < 720 ? 'barrer' : 'esperar' });
  if (r > 420 && r < 1320) out.push({ papel: 'tendero', en: 'tienda.puerta', mov: 'parada' });
  if (r > 600 && r < 1200) out.push({ papel: 'vecino', en: 'parque.puerta', mov: 'esperar' });
  return out;
}

/* ---------- qué puede pasar ---------- */

export function momentoEn(e: Estado, con: Papel | null, quien: Persona | null, extra: Partial<Momento> = {}): Momento {
  return { etapa: etapaDe(e), reloj: e.reloj, con, rasgo: quien?.rasgo, rol: quien?.rol, cercania: 'platicando', yaPaso: new Set(e.afuera ?? []), ...extra };
}

/** Cada papel tiene que poder estar ahí, y nadie puede salir dos veces. */
function repartoPosible(e: Estado, s: SituacionFuera, otro: Persona | null, conmigo: boolean): boolean {
  if (conmigo && !s.reparto.includes('otro')) return false;
  return s.reparto.every((p) => {
    if (p === 'el') return elPuedeSalir(e);
    if (p === 'otro') return otro !== null;
    if (p === 'suegra') return !elFuera(e);
    const q = personaDe(e, p, otro);
    return !q || (libre(e, q.id) && q.id !== otro?.id);
  });
}

/** Lo que te pasa al andar cerca de un lugar; null si a esta hora no pasa nada ahí. */
export function elegirSituacion(e: Estado, lugar: LugarFueraId, otro: Persona | null, conmigo: boolean, rng: Rng = Math.random): SituacionFuera | null {
  const con: Papel | null = conmigo ? 'otro' : null;
  const vistas = (e.afuera ?? []).filter((id) => SITUACIONES.some((s) => s.id === id)).slice(-SIN_REPETIR);
  const dura = (s: SituacionFuera): number => ((s.si?.hasta ?? 1440) - (s.si?.desde ?? 0) + 1440) % 1440 || 1440;
  const aqui = SITUACIONES.filter((s) => s.lugares.includes(lugar) && !vistas.includes(s.id) && repartoPosible(e, s, otro, conmigo));
  const aTiempo = (s: SituacionFuera, tope: number): boolean => {
    for (let d = 0; d <= tope; d += HOLGURA) if ([d, -d].some((x) => seCumple(s.si, momentoEn(e, con, otro, { reloj: (e.reloj + x + 1440) % 1440 })))) return true;
    return false;
  };
  const deAhora = aqui.filter((s) => aTiempo(s, HOLGURA));
  const nuevas = deAhora.length ? deAhora : aqui.filter((s) => dura(s) >= HORA_ABIERTA && aTiempo(s, HOLGURA_LARGA));
  // Si él está justo ahí (su casa, su trabajo), es más fácil topártelo.
  const suyo = SALIDA[lugarPorId(e.ciclo, tramoEl(e).lugar).zona] === lugar;
  const peso = (s: SituacionFuera): number => s.peso * (s.tema === 'el' && suyo ? 2 : 1);
  let k = rng() * nuevas.reduce((t, s) => t + peso(s), 0);
  for (const s of nuevas) { k -= peso(s); if (k <= 0) return s; }
  return null;
}

/** Lo que puedes hacer aquí: con quien esté cerca, o tú sola. */
export function accionesAqui(e: Estado, lugar: LugarFueraId, otro: Persona | null, conmigo: boolean, cerca: readonly Papel[]): { accion: AccionFuera; con: Papel | null }[] {
  const out: { accion: AccionFuera; con: Papel | null }[] = [];
  for (const accion of ACCIONES_AFUERA) {
    if (accion.lugares !== 'todos' && !accion.lugares.includes(lugar)) continue;
    const con: Papel | null | undefined = accion.con === 'sola' ? (conmigo ? undefined : null) : accion.con === 'cualquiera' ? (otro && cerca.includes('otro') ? 'otro' : undefined) : accion.con.find((p) => cerca.includes(p));
    if (con === undefined) continue;
    if (!seCumple(accion.si, momentoEn(e, conmigo ? 'otro' : null, otro, { cercania: accion.si?.cercania ?? 'platicando' }))) continue;
    out.push({ accion, con });
  }
  return out;
}

/* ---------- qué cambia ---------- */

export const llenar = (t: string, e: Estado, p: Persona | null, nombre = ''): string => t.replaceAll('{n}', e.nombre).replaceAll('{p}', p?.nombre ?? nombre);

export const marcarAfuera = (e: Estado, ids: readonly string[]): Estado => ({ ...e, afuera: [...(e.afuera ?? []).filter((x) => !ids.includes(x)), ...ids] });

/** Suma lo que provocó una reacción. `testigo` es quien lo cuenta, si es alguien de tu historia. */
export function aplicarReaccion(e: Estado, r: Reaccion, d: { texto: string; persona: Persona | null; testigo: Persona | null }): Estado {
  const { interes, rumor, ...deltas } = r.efectos;
  let s = ajustar(e, deltas);
  if (interes && d.persona) s = { ...s, interes: { ...s.interes, [d.persona.id]: clamp((s.interes[d.persona.id] ?? 0) + interes, 0, 130) } };
  if (rumor && !elFuera(s)) {
    const [s1, actoId] = nuevoId(s, 'acto');
    // Quien iba contigo no se delata solo: lo cuenta la vecina.
    const nodo = d.testigo && d.testigo.id !== d.persona?.id ? d.testigo.id : 'vecina';
    s = sembrarRumor(s1, { actoId, acto: d.persona ? CHISME.con.replaceAll('{p}', d.persona.nombre) : CHISME.sola, con: d.persona?.id ?? null, lugar: CALLE, hora: ahora(s1), nodo });
  }
  return anotar(s, d.texto);
}

/** Qué cambió, en palabras cortas; lo más fuerte primero y dos como mucho. */
export function cambiosDe(rs: readonly Reaccion[], e: Estado, p: Persona | null): string[] {
  const t = { sospecha: 0, rabia: 0, confianza: 0, quiebre: 0, tierno: 0, interes: 0 };
  let rumor = false;
  for (const r of rs) { for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += r.efectos[k] ?? 0; rumor = rumor || !!r.efectos.rumor; }
  const el = !elFuera(e), l: [number, string][] = [];
  if (el) {
    l.push([t.sospecha, t.sospecha > 0 ? CAMBIOS.sospechaSube : CAMBIOS.sospechaBaja], [t.rabia, t.rabia > 0 ? CAMBIOS.rabiaSube : CAMBIOS.rabiaBaja], [t.confianza, t.confianza > 0 ? CAMBIOS.confianzaSube : CAMBIOS.confianzaBaja], [t.quiebre, t.quiebre > 0 ? CAMBIOS.quiebreSube : CAMBIOS.quiebreBaja]);
    if (t.tierno > 0) l.push([t.tierno, CAMBIOS.tiernoSube]);
  }
  if (p) l.push([t.interes, t.interes > 0 ? CAMBIOS.interesSube : CAMBIOS.interesBaja]);
  const out = l.filter(([n]) => n !== 0).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 2).map(([, x]) => llenar(x, e, p));
  return rumor ? [...out.slice(0, 1), CAMBIOS.rumor] : out;
}
