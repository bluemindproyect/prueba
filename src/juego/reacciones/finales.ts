import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import { MENSAJES_EL } from '../datos/textos-telefono-contactos-caso';
import { INSISTE_MADRE, PREGUNTAS_MADRE } from '../datos/textos-mensajes-hud';
import type { SituacionMadre } from '../datos/textos-mensajes-hud';
import { FIJOS, LOCO, MADRE, MUERTE, TEXTO_QUEJA } from '../datos/textos-encierro-locura-y-luto';
import type { Numero } from '../datos/textos-encierro-locura-y-luto';
import type { Estado } from './reacciones-del-mundo';
import { elAqui, elFuera, hora, lugarPorId, personas, presentes, tramoActual } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { chatDe, escribirA, escribirDe, recortado } from './chats';
import { sembrarRumor } from './rumores';
import { certeza, registrar } from './tablero';
import { acumular, ahora, ajustar, anotar, azar, clamp, nuevoId, ponerSituacion, puertaFresca } from './sistemas-estado';
import type { Contacto, HiloMuerto, Mensaje, Rng } from './sistemas-estado';

/**
 * LOS FINALES DE ÉL Y LO QUE QUEDA
 * ================================
 * - Loco o deprimido: con el quiebre arriba de 92 se rompe. Con rabia o un caso armado se
 *   vuelve loco (te manda quejas cada seis horas, unas ciertas y otras inventadas, con el mismo
 *   tono); si no, se apaga (depresión). En los dos se le puede encerrar (`encierro.ts`).
 * - Muerto: el sicario. Su chat se queda donde estaba, apagado, con la fecha de la última vez;
 *   lo que le escribes sale con una palomita y nunca llega a «visto». Se guarda entre ciclos.
 *   Lo mismo con los contactos que mandas matar.
 * - El velorio: cuatro horas. Si vas, te consuelan y nadie sospecha; si no, corre el rumor.
 * - Su mamá: lo puedes mandar con ella dos horas, y te escribe; contestarle sube su cariño.
 */

/* ---------- los contactos fijos: su mamá, la policía, el psiquiátrico ---------- */

const contactoBase = (id: string, nombre: string, tipo: Contacto['tipo'], bio: string, piel: string, pelo: string): Contacto => ({
  id,
  nombre,
  tipo,
  persona: null,
  bio,
  vio: null,
  lealtad: 70,
  vence: null,
  total: 240,
  demanda: null,
  liston: 1,
  historial: [],
  archivado: false,
  candado: false,
  muerto: false,
  congelado: false,
  aporteQuiebre: 0,
  favorDebe: 0,
  flechas: [],
  piel,
  pelo,
});

function asegurarFijos(e: Estado): Estado {
  let s = e;
  if (!elFuera(s) && !s.contactos.some((c) => c.id === MADRE.id)) s = { ...s, contactos: [...s.contactos, contactoBase(MADRE.id, MADRE.nombre, 'madre', MADRE.bio.replaceAll('{n}', s.nombre), MADRE.piel, MADRE.pelo)] };
  // La policía y el psiquiátrico están desde el inicio; solo contestan en serio cuando él ya no está bien.
  for (const n of ['policia', 'psiquiatrico'] as Numero[]) {
    if (s.contactos.some((c) => c.id === n)) continue;
    s = { ...s, contactos: [...s.contactos, contactoBase(n, FIJOS[n].nombre, n, FIJOS[n].bio, '#c9d1dc', '#1d2433')] };
  }
  return s;
}

/* ---------- se rompe ---------- */

function llegarAFinal(e: Estado): Estado {
  if (e.final || e.quiebre < 92) return e;
  const loco = e.rabia >= 35 || certeza(e) >= 50;
  const t = ahora(e);
  let s: Estado = { ...e, final: loco ? 'loco' : 'depresion', proximaAcusacion: t + 90 };
  const texto = (loco ? LOCO.llega : LOCO.deprimido).replaceAll('{n}', s.nombre);
  s = anotar(s, texto);
  return ponerSituacion(asegurarFijos(s), { tipo: 'aviso', titulo: loco ? '🌀' : '🩶', texto, opciones: [{ id: 'ok', texto: 'Entendido' }], datos: {} });
}

/* ---------- el estado loco: sus quejas ---------- */

/** Con quién estuviste de verdad (para que sus aciertos apunten a algo). */
function aQuienVio(e: Estado, rng: Rng): { p: string; l: string } | null {
  const con = personas(e.ciclo).filter((p) => (e.veces[p.id] ?? 0) > 0 && !e.muertos.includes(p.id));
  if (!con.length) return null;
  const p = azar(con, rng);
  const ev = e.evidencias.filter((x) => x.persona === p.id);
  const lugar = ev.length ? azar(ev, rng).lugar : 'hotel-cuarto';
  return { p: p.nombre, l: lugarPorId(e.ciclo, lugar).nombre.toLowerCase() };
}

/** Una queja suya: con lucidez alta acierta más. Aciertos e inventos se ven igual. */
export function quejaLoco(e: Estado, rng: Rng = Math.random): Estado {
  const t = ahora(e);
  const real = aQuienVio(e, rng);
  const cierta = !!real && rng() < 0.3 + e.lucidez / 200;
  const texto = cierta && real ? azar(LOCO.aciertos, rng).replaceAll('{p}', real.p).replaceAll('{l}', real.l) : azar(LOCO.inventos, rng).replaceAll('{x}', azar(LOCO.falsos, rng));
  const [s0, id] = nuevoId(e, 'm');
  const m: Mensaje = { id, de: 'el', texto, en: t, leido: false, queja: { cierta, contestada: false } };
  let s: Estado = { ...s0, chat: [...s0.chat, m].slice(-60), burbujaFija: { color: e.rabia >= 50 ? 'rojo' : 'naranja', hasta: t + 90 }, senal: { ...s0.senal, golpe: s0.senal.golpe + 1 } };
  // Delante de otros: entra a su tablero, sea cierta o no.
  const gente = elAqui(s) ? presentes(s) : [];
  if (gente.length) {
    s = { ...s, quejaTexto: texto, senal: { ...s.senal, queja: s.senal.queja + 1 } };
    s = anotar(s, LOCO.publica.replaceAll('{n}', s.nombre).replaceAll('{t}', gente.map(({ p }) => p.nombre).join(' y ')));
    s = cierta ? registrar(s, { tipo: 'testimonio', lugar: s.lugar, hora: t, texto, peso: 10 }) : registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: LOCO.sinPrueba, peso: 4 });
  }
  return s;
}

/** Contestar una queja: darle la razón lo calma; mentirle en un acierto sube la sospecha. */
export function contestarQueja(e: Estado, msgId: string, op: 'razon' | 'mentira' | 'silencio'): Estado {
  const m = e.chat.find((x) => x.id === msgId);
  if (!m?.queja || m.queja.contestada) return e;
  const t = ahora(e);
  let s: Estado = { ...e, chat: e.chat.map((x) => (x.id === msgId && x.queja ? { ...x, leido: true, queja: { ...x.queja, contestada: true } } : { ...x, leido: true })) };
  const mio = (texto: string): Estado => {
    const [x, id] = nuevoId(s, 'm');
    const m2: Mensaje = { id, de: 'yo', texto, en: t, leido: true };
    return { ...x, chat: [...x.chat, m2].slice(-60) };
  };
  if (op === 'razon') {
    s = mio(TEXTO_QUEJA.razon);
    s = ajustar({ ...s, calmaHasta: t + 240, proximaAcusacion: Math.max(s.proximaAcusacion, t + 600) }, { rabia: -15 });
    return anotar(s, LOCO.razon);
  }
  if (op === 'mentira') {
    s = mio(TEXTO_QUEJA.mentira);
    if (m.queja.cierta) return anotar(ajustar(s, { sospecha: 8, intriga: 4 }), LOCO.mentiraAcierto);
    return anotar(s, LOCO.mentira);
  }
  for (let i = 1; i <= 3; i++) s = encolar(s, 'mensaje', t + i * 2, null, { texto: azar(MENSAJES_EL.rojo), de: 'el' });
  return anotar(ajustar(s, { intriga: 3 }), LOCO.silencio);
}

/* ---------- la muerte ---------- */

/** El velorio: al día siguiente a las 10 (o en seis horas, lo que sea después). Dura cuatro. */
function abrirLuto(e: Estado, id: string, nombre: string): Estado {
  const t = ahora(e);
  const manana10 = (e.dia + 1) * 1440 + 600;
  const cuando = Math.max(t + 360, manana10);
  const s: Estado = { ...e, luto: { id, nombre, cuando, hasta: cuando + 240, fue: false, mensaje: false, cerrado: false } };
  return anotar(s, MUERTE.velorioAviso.replaceAll('{c}', nombre).replaceAll('{h}', hora(cuando % 1440)));
}

const ultimaVez = (chat: Mensaje[], t: number): number => chat[chat.length - 1]?.en ?? t;

/** Él muere: su chat se queda donde estaba, apagado, como trofeo. */
export function morirEl(e: Estado): Estado {
  const t = ahora(e);
  const hilo: HiloMuerto = { id: `el-${e.ciclo}`, nombre: e.nombre, ciclo: e.ciclo, chat: e.chat, fechaUltima: ultimaVez(e.chat, t), resumen: null, trofeo: true, piel: LOOK_EL.piel, pelo: LOOK_EL.pelo };
  let s: Estado = { ...e, final: 'asesinado', encierro: null, puerta: puertaFresca(), hilos: [...e.hilos, hilo], chat: [], encolados: [] };
  s = anotar(s, MUERTE.el.replaceAll('{n}', e.nombre));
  return abrirLuto(s, hilo.id, e.nombre);
}

/** Un contacto muere: su chat se queda como hilo; si ya había hablado, su testimonio queda sin confirmar. */
export function morirContacto(e: Estado, c: Contacto): Estado {
  const t = ahora(e);
  const chat = chatDe(e, c.id);
  const hilo: HiloMuerto = { id: c.id, nombre: c.nombre, ciclo: e.ciclo, chat, fechaUltima: ultimaVez(chat, t), resumen: null, trofeo: true, habiaHablado: c.candado, piel: c.piel, pelo: c.pelo };
  let s: Estado = { ...e, hilos: [...e.hilos.filter((h) => h.id !== c.id), hilo] };
  if (c.candado && c.persona) {
    // (la nota la pone `ejecutar` con SICARIO.sinPrueba)
    s = { ...s, evidencias: s.evidencias.map((x) => (x.tipo === 'testimonio' && x.persona === c.persona ? { ...x, peso: Math.round(x.peso / 2), texto: `${x.texto} ${MUERTE.sinConfirmar}` } : x)) };
  }
  return s.luto && !s.luto.cerrado ? s : abrirLuto(s, c.id, c.nombre);
}

/** El hilo de alguien que ya no está (de cualquier ciclo). */
export const hiloPorId = (e: Estado, id: string): HiloMuerto | undefined => e.hilos.find((h) => h.id === id);

/** Escribirle al vacío: una palomita y nunca dos. */
export function escribirAlVacio(e: Estado, id: string, texto: string): Estado {
  const h = hiloPorId(e, id);
  if (!h) return e;
  const [s, mid] = nuevoId(e, 'm');
  const m: Mensaje = { id: mid, de: 'yo', texto, en: ahora(e), leido: true, alVacio: true };
  return anotar({ ...s, hilos: s.hilos.map((x) => (x.id === id ? { ...x, chat: [...x.chat, m].slice(-80) } : x)) }, MUERTE.alVacio);
}

/** Releer el hilo: sacas una hora de un mensaje viejo (una ficha con peso 8, una sola vez). */
export function releer(e: Estado, id: string): Estado {
  const h = hiloPorId(e, id);
  if (!h) return e;
  if (h.releido) return anotar(e, MUERTE.yaReleido);
  const suyos = h.chat.filter((m) => m.de === 'el');
  const m = suyos[suyos.length - 1] ?? h.chat[h.chat.length - 1];
  let s: Estado = { ...e, hilos: e.hilos.map((x) => (x.id === id ? { ...x, releido: true } : x)) };
  if (!m) return anotar(s, MUERTE.yaReleido);
  s = registrar(s, { tipo: 'hora', lugar: s.lugar, hora: m.en, texto: `${h.nombre}: «${m.texto}»`, peso: 8 });
  return anotar(s, MUERTE.releer.replaceAll('{h}', hora(m.en % 1440)));
}

/** No ir al velorio y mandar un mensaje a la familia: cuenta la mitad. */
export const mensajeVelorio = (e: Estado): Estado => (e.luto && !e.luto.cerrado && !e.luto.fue ? anotar({ ...e, luto: { ...e.luto, mensaje: true } }, MUERTE.mensaje) : e);

/** El velorio abierto ahora. */
export const velorioAbierto = (e: Estado): boolean => !!e.luto && !e.luto.cerrado && ahora(e) >= e.luto.cuando && ahora(e) < e.luto.hasta;

function pasoLuto(e: Estado): Estado {
  const l = e.luto;
  if (!l || l.cerrado) return e;
  const t = ahora(e);
  // Llegaste al velorio: te consuelan.
  if (!l.fue && e.lugar === 'velorio' && t >= l.cuando && t < l.hasta) {
    const s: Estado = { ...e, luto: { ...l, fue: true }, contactos: e.contactos.map((c) => (c.vence !== null && !c.muerto ? { ...c, vence: c.vence + 60 } : c)) };
    return anotar(elFuera(s) ? s : ajustar(s, { sospecha: -6, confianza: 6 }), MUERTE.fuiste.replaceAll('{c}', l.nombre));
  }
  if (t < l.hasta) return e;
  // Se cerró. Si no fuiste: la gente lo nota y corre el rumor.
  let s: Estado = { ...e, luto: { ...l, cerrado: true } };
  if (l.fue) return s;
  const pena = l.mensaje ? 20 : 40;
  s = { ...s, contactos: s.contactos.map((c) => (c.vence !== null && !c.muerto && !c.candado ? { ...c, vence: c.vence - pena } : c)) };
  if (!elFuera(s)) s = acumular(s, { sospecha: Math.round(pena / 4) });
  const nodo = s.contactos.find((c) => !c.muerto && c.persona)?.id;
  if (nodo) s = sembrarRumor(s, { actoId: `velorio-${l.id}`, acto: MUERTE.rumor.replaceAll('{c}', l.nombre), con: null, lugar: 'velorio', hora: t, nodo });
  return anotar(s, MUERTE.noFuiste.replaceAll('{c}', l.nombre));
}

/* ---------- su mamá ---------- */

/** Se puede mandar con ella: lo quiere, él anda en casa y no está ya con ella. */
export function puedeConMadre(e: Estado): boolean {
  const tr = tramoActual(e);
  return !elFuera(e) && !e.encierro && e.carinoMadre >= 30 && !!tr && !tr.desvio && tr.act !== 'dormir' && lugarPorId(e.ciclo, tr.lugar).zona === 'casa';
}

/** «Anda con tu mamá»: se va dos horas, ella queda encantada y él vuelve con algo. */
export function mandarConMadre(e: Estado): Estado {
  if (!puedeConMadre(e)) return anotar(e, MADRE.noAhora.replaceAll('{n}', e.nombre));
  const t = ahora(e);
  const [s0, id] = nuevoId(e, 'dv');
  let s: Estado = { ...s0, carinoMadre: clamp(s0.carinoMadre + 8), rutinaMods: { ...s0.rutinaMods, desvios: [...s0.rutinaMods.desvios.filter((x) => x.a > t - 2880), { id, de: t, a: t + 120, lugar: 'fuera-madre', hace: MADRE.hace, act: 'madre', secreto: false }] } };
  s = encolar(s, 'ambiente', t + 120, null, { texto: azar(MADRE.vuelve).replaceAll('{n}', e.nombre) });
  return anotar(s, MADRE.mandar.replaceAll('{n}', e.nombre));
}

/** Contestarle a su mamá. En pleno acto sale corto y sin acentos, y ella no nota nada. */
export function contestarMadre(e: Estado, texto: string): Estado {
  return { ...escribirA(e, MADRE.id, e.enActo ? recortado(texto) : texto), carinoMadre: clamp(e.carinoMadre + 3) };
}

/** Cómo está él, visto por su mamá: decide de qué te pregunta. */
function situacionMadre(e: Estado): SituacionMadre {
  if (e.encierro?.dentro) return e.encierro.tipo;
  if (e.final === 'coma') return 'coma';
  if (e.final === 'loco') return 'loco';
  return 'normal';
}

function pasoMadre(e: Estado, rng: Rng): Estado {
  if (elFuera(e) || !e.contactos.some((c) => c.id === MADRE.id)) return e;
  const t = ahora(e);
  const chat = chatDe(e, MADRE.id);
  const ult = chat[chat.length - 1];
  const sinContestar = !!ult && ult.de === 'el';
  // Te escribe a mediodía o en la tarde, a veces: pregunta por lo que está pasando con él.
  // Si ya te preguntó algo y no contestas, no te escribe otra cosa encima.
  if ((e.reloj === 780 || e.reloj === 1140) && !sinContestar && rng() < 0.5) {
    const p = azar(PREGUNTAS_MADRE[situacionMadre(e)], rng);
    return escribirDe(e, MADRE.id, p.texto, p.tema);
  }
  // Si tardas una hora, insiste una vez y ya.
  if (sinContestar && ult.tema !== INSISTE_MADRE.tema && t - ult.en === 60) return escribirDe({ ...e, carinoMadre: clamp(e.carinoMadre - 2) }, MADRE.id, INSISTE_MADRE.texto, INSISTE_MADRE.tema);
  return e;
}

/* ---------- el paso ---------- */

/** Paso de los finales: llegar a loco o deprimido, sus quejas, el velorio, su mamá. */
export function pasoFinales(e: Estado, rng: Rng = Math.random): Estado {
  // Su mamá, la policía y el psiquiátrico entran a tu lista desde el primer minuto.
  let s = e.reloj % 30 === 0 || !e.contactos.some((c) => c.id === 'policia') ? asegurarFijos(e) : e;
  s = llegarAFinal(s);
  const t = ahora(s);
  if (s.final === 'loco' && !s.encierro?.dentro && t >= s.proximaAcusacion) {
    s = quejaLoco(s, rng);
    s = { ...s, proximaAcusacion: t + 360 };
  }
  s = pasoLuto(s);
  return pasoMadre(s, rng);
}
