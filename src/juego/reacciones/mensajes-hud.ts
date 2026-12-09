import { INVITAR, TEMAS } from '../datos/textos-mensajes-hud';
import type { Tema } from '../datos/textos-mensajes-hud';
import { A_CONTACTO_CARINO, A_CONTACTO_COQUETEO, A_EL, A_TESTIGO_AMENAZA, A_TESTIGO_RUEGO, CONTESTA, DICHO, NO_CONTESTAR } from '../datos/textos-mensajes-hud';
import type { CategoriaHud, TonoEl } from '../datos/textos-mensajes-hud';
import { CAMARA, MENTIRAS_CONTACTO, NOMBRE_DEMANDA, SICARIO } from '../datos/textos-telefono-contactos-caso';
import { DISTRACCIONES } from '../datos/textos-rutina-puerta-cuerpo';
import { MADRE } from '../datos/textos-encierro-locura-y-luto';
import type { Estado } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { escribirA, preguntaPendiente } from './chats';
import { cuando } from './fechas';
import { cancelarSicario, cobrarleFavor, contacto, cumplirDemanda, fraseDemanda, maximoPrestamo, mentirContacto, OBJETIVO_EL, objetivosSicario, PRECIO_SICARIO, puedeIrPorEl } from './contactos';
import { bloqueado, disponibles, enRecarga, usar } from './coartadas';
import { pedirPrestado } from './deudas';
import { pedirPago } from './dinero';
import { distraer, porQueNo } from './distracciones';
import { contestarMadre, mandarConMadre, puedeConMadre } from './finales';
import { camaraLista, chatAbierto, incomunicado, mandarFoto, mandarTexto, noMandar } from './telefono';
import { ahora, anotar, azar, clamp } from './sistemas-estado';
import { lugarPorId, lugares } from './reacciones-del-mundo';
import { crearPlan } from './planes';
import type { Contacto, Rng, TipoDistraccion } from './sistemas-estado';

/**
 * EL HUD DE MENSAJES
 * ==================
 * Lo que le puedes mandar a cada quien, agrupado por categorías (la barra de íconos sobre el
 * chat). Cada contacto ve solo las categorías que le tocan: a él, cariño, excusas, calentarlo,
 * cortarlo, fotos y ganar tiempo; a un testigo, lo que pide, mentirle, rogarle o amenazarlo;
 * a tu amiga y a la gente de él, que te cubran, favores y cariño; a R., el encargo.
 *
 * Elegir una opción escribe tu línea en el chat, aplica su efecto y deja en la cola la
 * respuesta del otro (llega uno a tres minutos después, como un mensaje de verdad).
 */

export interface OpcionHud {
  id: string;
  texto: string;
  detalle?: string;
  /** no se puede ahora */
  off?: boolean;
}

export interface GrupoHud {
  cat: CategoriaHud;
  opciones: OpcionHud[];
}

const sinComillas = (t: string): string => t.replace(/[«»]/g, '');
const lista = (textos: readonly string[], off = false): OpcionHud[] => textos.map((texto, i) => ({ id: String(i), texto, off }));
const dinero = (m: number): string => `$${m.toLocaleString('es-MX')}`;

/* =====================================================================
   A ÉL
   ===================================================================== */

const TONO: Record<'carino' | 'excusa' | 'caliente' | 'cortante', TonoEl> = { carino: 'carino', excusa: 'mentira', caliente: 'caliente', cortante: 'frio' };
const TOMAS = ['frontal', 'techo', 'sabana', 'conOtro'] as const;
type Toma = (typeof TOMAS)[number];

/** Las categorías del chat con él. */
export function gruposEl(e: Estado): GrupoHud[] {
  const off = !chatAbierto(e) || incomunicado(e);
  const fotoOff = !camaraLista(e) || incomunicado(e);
  const tiempo: OpcionHud[] = (Object.keys(DISTRACCIONES) as TipoDistraccion[]).map((k) => ({ id: k, texto: DISTRACCIONES[k].texto, detalle: DISTRACCIONES[k].detalle, off: !!porQueNo(e, k) }));
  if (e.contactos.some((c) => c.id === MADRE.id)) tiempo.push({ id: 'madre', texto: MADRE.boton.replaceAll('{n}', e.nombre), detalle: MADRE.detalle, off: !puedeConMadre(e) });
  return [
    { cat: 'carino', opciones: lista(A_EL.carino, off) },
    { cat: 'excusa', opciones: lista(A_EL.excusa, off) },
    { cat: 'caliente', opciones: lista(A_EL.caliente, off) },
    { cat: 'cortante', opciones: [...lista(A_EL.cortante, off), { id: 'nada', texto: NO_CONTESTAR, detalle: CAMARA.nada.detalle }] },
    { cat: 'foto', opciones: TOMAS.map((k) => ({ id: k, texto: CAMARA[k].texto, detalle: CAMARA[k].detalle, off: fotoOff || (k === 'conOtro' && !e.pendiente) })) },
    { cat: 'tiempo', opciones: tiempo },
  ];
}

/** Eliges algo del chat con él. */
export function elegirEl(e: Estado, cat: CategoriaHud, id: string, rng: Rng = Math.random): Estado {
  switch (cat) {
    case 'carino':
    case 'excusa':
    case 'caliente':
    case 'cortante': {
      if (id === 'nada') return noMandar(e);
      const texto = A_EL[cat][Number(id)];
      return texto ? mandarTexto(e, texto, TONO[cat], rng) : e;
    }
    case 'foto': {
      const toma = TOMAS.find((k) => k === id) as Toma | undefined;
      return toma ? mandarFoto(e, toma, toma === 'conOtro' ? e.pendiente : null, rng) : e;
    }
    case 'tiempo':
      if (id === 'madre') return mandarConMadre(e);
      return id in DISTRACCIONES ? distraer(e, id as TipoDistraccion, rng) : e;
    default:
      return e;
  }
}

/* =====================================================================
   A LOS CONTACTOS
   ===================================================================== */

/** Un testigo con el reloj corriendo (todavía se le puede hablar de lo que vio). */
const testigoVivo = (c: Contacto): boolean => !!c.vio && !c.candado && c.vence !== null && c.tipo !== 'roommate';
/** Marca en su historial para que rogar y amenazar sirvan una vez por cada cosa que pide. */
const marca = (c: Contacto, que: 'rogo' | 'amenazo'): string => `${que}:${c.liston}`;
const usado = (c: Contacto, que: 'rogo' | 'amenazo'): boolean => c.historial.includes(marca(c, que));
const prestamoDe = (c: Contacto): number => Math.min(5000, Math.floor(maximoPrestamo(c) / 500) * 500);

/** La pregunta pendiente de un contacto, si es una que sabemos contestar. */
const temaPendiente = (e: Estado, id: string): Tema | null => {
  const t = preguntaPendiente(e, id);
  return t && t in TEMAS ? (t as Tema) : null;
};
/** `{n}` él y `{f}` cuándo sale del encierro. */
const conFecha = (e: Estado, t: string): string => t.replaceAll('{n}', e.nombre).replaceAll('{f}', e.encierro ? cuando(e.encierro.hasta, ahora(e)) : '');

/** Las categorías del chat con un contacto. */
export function gruposContacto(e: Estado, c: Contacto): GrupoHud[] {
  if (c.muerto || c.tipo === 'policia' || c.tipo === 'psiquiatrico' || c.tipo === 'cobrador') return [];

  if (c.tipo === 'sicario') {
    if (e.sicario.objetivo) return [{ cat: 'encargo', opciones: [{ id: 'preguntar', texto: DICHO.preguntar }, { id: 'cancelar', texto: DICHO.cancelar, detalle: SICARIO.cancelado }] }];
    const precio = dinero(PRECIO_SICARIO());
    const opciones: OpcionHud[] = objetivosSicario(e).map((o) => ({ id: o.id, texto: DICHO.encargo.replaceAll('{c}', o.nombre), detalle: precio }));
    if (puedeIrPorEl(e)) opciones.unshift({ id: OBJETIVO_EL, texto: DICHO.encargoEl.replaceAll('{n}', e.nombre), detalle: `${precio} · ${SICARIO.aElDetalle}` });
    return [{ cat: 'encargo', opciones }];
  }

  // Lo que te preguntó y no has contestado va primero, con respuestas para ESA pregunta.
  const tema = temaPendiente(e, c.id);
  const contestar: GrupoHud[] = tema ? [{ cat: 'responder', opciones: lista(TEMAS[tema].responder.map((t) => conFecha(e, t))) }] : [];

  if (c.id === MADRE.id) {
    return [...contestar, { cat: 'hijo', opciones: [{ id: 'hijo', texto: DICHO.hijo.replaceAll('{n}', e.nombre), detalle: MADRE.detalle, off: !puedeConMadre(e) }] }];
  }

  const grupos: GrupoHud[] = [...contestar];
  if (testigoVivo(c)) {
    if (c.demanda) grupos.push({ cat: 'pide', opciones: [{ id: 'cumplir', texto: DICHO.cumplir, detalle: `${NOMBRE_DEMANDA[c.demanda]}: ${fraseDemanda(c)}`, off: c.congelado }] });
    grupos.push({ cat: 'mentir', opciones: MENTIRAS_CONTACTO.map((m) => ({ id: m.id, texto: sinComillas(m.texto) })) });
    grupos.push({ cat: 'rogar', opciones: lista(A_TESTIGO_RUEGO, usado(c, 'rogo')) });
    grupos.push({ cat: 'amenazar', opciones: lista(A_TESTIGO_AMENAZA, usado(c, 'amenazo')) });
  }
  const cos = disponibles(e, c.id);
  if (cos.length) grupos.push({ cat: 'cubrir', opciones: cos.map((x) => ({ id: x.id, texto: sinComillas(x.texto), detalle: x.detalle.replaceAll('{n}', e.nombre), off: bloqueado(e, c.id) || enRecarga(e, c.id, x.id) })) });
  const favores: OpcionHud[] = [];
  if (c.favorDebe > 0) favores.push({ id: 'cobrar', texto: DICHO.favor });
  const m = prestamoDe(c);
  if (m >= 500) favores.push({ id: 'prestamo', texto: DICHO.prestamo.replace('{m}', m.toLocaleString('es-MX')) });
  if (favores.length) grupos.push({ cat: 'favores', opciones: favores });
  const leGustas = c.tipo === 'amante' || (!!c.persona && (e.interes[c.persona] ?? 0) > 0);
  if (leGustas) grupos.push({ cat: 'coquetear', opciones: lista(A_CONTACTO_COQUETEO) });
  // Invitarlo a coger: a cualquiera del mundo (con cuerpo), al lugar que elijas.
  if (c.persona && !roommateOTestigo(c)) grupos.push({ cat: 'invitar', opciones: lugaresParaInvitar(e, c).map((l) => ({ id: l.id, texto: l.nombre, detalle: INVITAR.detalle })) });
  grupos.push({ cat: 'carino', opciones: lista(A_CONTACTO_CARINO) });
  return grupos;
}

/** La respuesta del contacto: llega en uno a tres minutos. */
function contesta(e: Estado, id: string, textos: readonly string[], rng: Rng): Estado {
  return encolar(e, 'mensaje', ahora(e) + 1 + Math.floor(rng() * 3), null, { contacto: id, texto: azar(textos, rng) });
}

const cambiar = (e: Estado, id: string, f: (c: Contacto) => Contacto): Estado => ({ ...e, contactos: e.contactos.map((c) => (c.id === id ? f(c) : c)) });
const anotarEn = (c: Contacto, nota: string): Contacto => ({ ...c, historial: [...c.historial, nota].slice(-12) });

/** Eliges algo del chat con un contacto. */
export function elegirContacto(e: Estado, id: string, cat: CategoriaHud, op: string, rng: Rng = Math.random): Estado {
  const c = contacto(e, id);
  if (!c || c.muerto) return e;
  const opcion = gruposContacto(e, c)
    .find((g) => g.cat === cat)
    ?.opciones.find((o) => o.id === op);
  if (!opcion || opcion.off) return e;
  const roommate = c.tipo === 'roommate';
  let s = e;

  switch (cat) {
    case 'encargo': {
      s = escribirA(s, id, opcion.texto);
      if (op === 'cancelar') return contesta(cancelarSicario(s), id, CONTESTA.cancelar, rng);
      if (op === 'preguntar') return contesta(s, id, CONTESTA.preguntar, rng);
      // Paga y R. contesta «ok» al cobrarse (`contratar`).
      return pedirPago(s, { concepto: SICARIO.cargo, monto: PRECIO_SICARIO(), lugar: s.lugar, nombre: SICARIO.cargo, tras: `sicario:${op}`, dobleEnEfectivo: true, conFavor: true });
    }
    case 'responder': {
      const tema = temaPendiente(s, id);
      s = id === MADRE.id ? contestarMadre(s, opcion.texto) : escribirA(s, id, opcion.texto);
      return tema ? contesta(s, id, TEMAS[tema].devuelve, rng) : s;
    }
    case 'hijo':
      s = escribirA(s, id, opcion.texto);
      return contesta(mandarConMadre(s), id, CONTESTA.madreHijo, rng);
    case 'pide': {
      s = escribirA(s, id, opcion.texto);
      const antes = c.liston;
      s = cumplirDemanda(s, id, rng);
      return (contacto(s, id)?.liston ?? antes) > antes ? contesta(s, id, CONTESTA.cumplir, rng) : s;
    }
    case 'mentir': {
      s = escribirA(s, id, opcion.texto);
      const antes = c.vence ?? 0;
      s = mentirContacto(s, id, op, rng);
      return contesta(s, id, (contacto(s, id)?.vence ?? 0) > antes ? CONTESTA.mentir : CONTESTA.mentirMal, rng);
    }
    case 'rogar': {
      s = escribirA(s, id, opcion.texto);
      // La mitad de las veces le da lástima; si no, se harta.
      const bien = rng() < 0.5;
      s = cambiar(s, id, (x) => anotarEn({ ...x, vence: (x.vence ?? 0) + (bien ? 45 : -20) }, marca(c, 'rogo')));
      return contesta(s, id, bien ? CONTESTA.rogarBien : CONTESTA.rogarMal, rng);
    }
    case 'amenazar': {
      s = escribirA(s, id, opcion.texto);
      // Si se asusta, te da mucho más tiempo; si no, habla ya.
      const bien = rng() < 0.45;
      const t = ahora(s);
      s = cambiar(s, id, (x) => anotarEn({ ...x, vence: bien ? (x.vence ?? t) + 180 : t + 1 }, marca(c, 'amenazo')));
      return contesta(s, id, bien ? CONTESTA.amenazaBien : CONTESTA.amenazaMal, rng);
    }
    case 'cubrir':
      s = escribirA(s, id, opcion.texto);
      return contesta(usar(s, id, op), id, roommate ? CONTESTA.roommate : CONTESTA.coartada, rng);
    case 'favores':
      s = escribirA(s, id, opcion.texto);
      if (op === 'cobrar') return contesta(cobrarleFavor(s, id), id, CONTESTA.favor, rng);
      return contesta(pedirPrestado(s, id, prestamoDe(c)), id, roommate ? CONTESTA.roommate : CONTESTA.prestamo, rng);
    case 'coquetear':
      s = escribirA(s, id, opcion.texto);
      // A quien no está contando los minutos, le sube la lealtad.
      if (c.vence === null) s = cambiar(s, id, (x) => ({ ...x, lealtad: clamp(x.lealtad + 6) }));
      return contesta(s, id, roommate ? CONTESTA.roommate : CONTESTA.coqueteo, rng);
    case 'invitar':
      return invitarA(s, c, op, rng);
    case 'carino':
      s = escribirA(s, id, opcion.texto);
      if (c.vence === null) s = cambiar(s, id, (x) => ({ ...x, lealtad: clamp(x.lealtad + 4) }));
      return contesta(s, id, roommate ? CONTESTA.roommate : CONTESTA.carino, rng);
    default:
      return s;
  }
}

/** A quién se le puede escribir un mensaje nuevo (vivos, sin los números fijos). */
export const destinatarios = (e: Estado): Contacto[] => e.contactos.filter((c) => !c.muerto && !['policia', 'psiquiatrico', 'cobrador'].includes(c.tipo)).sort((a, b) => a.nombre.localeCompare(b.nombre));

/* =====================================================================
   INVITARLO: le dices dónde y llega ahí
   ===================================================================== */

const roommateOTestigo = (c: Contacto): boolean => c.tipo === 'roommate' || testigoVivo(c);
/** Los lugares privados de siempre y el dormitorio de su casa. */
const PARA_INVITAR = ['casa-habitacion', 'casa-bano', 'coche', 'hotel-cuarto', 'gym-vestidor', 'trabajo-archivo'];

export function lugaresParaInvitar(e: Estado, c: Contacto): { id: string; nombre: string }[] {
  const ids = c.persona ? [...PARA_INVITAR, `${c.persona}-dormitorio`] : PARA_INVITAR;
  const todos = lugares(e.ciclo);
  return ids.flatMap((id) => todos.filter((l) => l.id === id)).map((l) => ({ id: l.id, nombre: l.nombre }));
}

/** Le escribes que venga a coger: si puede, va a tu calendario privado y llega en 12 a 21 minutos. */
function invitarA(e: Estado, c: Contacto, lugar: string, rng: Rng): Estado {
  if (!c.persona) return e;
  const l = lugarPorId(e.ciclo, lugar);
  let s = escribirA(e, c.id, azar(INVITAR.pide, rng).replaceAll('{l}', l.nombre.toLowerCase()));
  const llega = ahora(s) + 12 + Math.floor(rng() * 10);
  const [x, error] = crearPlan(s, { tipo: 'privado', titulo: INVITAR.titulo.replaceAll('{p}', c.nombre), con: c.persona, lugar, de: llega, a: llega + 120 });
  if (error) return contesta(s, c.id, INVITAR.no, rng);
  s = contesta(x, c.id, INVITAR.si, rng);
  return encolar(s, 'mensaje', llega, null, { contacto: c.id, texto: INVITAR.llego.replaceAll('{l}', l.nombre.toLowerCase()), llega: c.persona, donde: lugar });
}

/** Llegó a donde lo invitaste: si estás ahí (y no con otro), te sigue y ya pueden cerrar la puerta. */
export function llegaInvitado(e: Estado, persona: string, lugar: string): Estado {
  if (e.lugar !== lugar || e.pendiente || e.enActo) return e;
  const nombre = e.contactos.find((x) => x.persona === persona)?.nombre ?? '';
  return anotar({ ...e, pendiente: persona }, INVITAR.sigue.replaceAll('{p}', nombre));
}
