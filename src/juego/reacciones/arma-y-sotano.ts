import { ECONOMIA } from '../ajustes/ajustes';
import { circuloDe, ROL_LABEL } from '../datos/datos-lugares-personas-y-tiempos';
import { BARRIO, BOLSAS, DISPARO, EXPLICAR, HABLA, HALLAZGO, MOCHILA, PASTILLAS, RASTROS_ARMA, SOLTAR, SOTANO } from '../datos/textos-arma-y-sotano';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, elFuera, etapaDe, lugarPorId, lugares, nuevoCiclo, personas, presentes, tramoEl, zonaDe } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { escribirDe } from './chats';
import { verActo } from './contactos';
import { pedirPago } from './dinero';
import { acusar, puedeAcusar } from './encierro';
import { morirContacto, morirEl } from './finales';
import { matarNodo, sembrarRumor } from './rumores';
import { registrar } from './tablero';
import { ajustar, ahora, anotar, azar, clamp, nuevoId, ponerSituacion } from './sistemas-estado';
import type { Caido, OpcionS, Preso, Rng, Situacion } from './sistemas-estado';

/**
 * EL ARMA, LAS BOLSAS Y EL SÓTANO
 * ===============================
 * - La pistola (R., $15,000, seis balas): dispara sin sicario ni espera, solo en tu casa, tu
 *   coche o el callejón. Cada tiro gasta una bala, deja un casquillo en el piso y salpica de
 *   sangre el cuarto. Se oye en toda la zona: él pregunta, los que estén cerca lo ven, el barrio
 *   sospecha (y mucho más si anda una patrulla). Si no es limpio queda herido: hay que rematarlo
 *   antes de que se arrastre a la calle.
 * - Las bolsas: dos por cuerpo (con dos ya no se ve qué es); la ropa manchada en bolsa deja de
 *   ser rastro. Si él ve una bolsa en la casa, pregunta. De noche nadie se fija en lo que sacas.
 * - Las pastillas: un vaso de agua y se duerme cuatro horas donde esté. Si no lo atas, despierta
 *   sin acordarse de nada, pero sabe que fue después de tu vaso.
 * - El sótano: arrastrarlo por los tobillos (ruido en los escalones), atarlo a la tubería con la
 *   boca tapada. Atado ya no es testigo: es algo de la casa. Despierta y forcejea hasta cansarse;
 *   hay que darle agua y comida o se muere; sin cinta habla y grita. Si es de la gente de él, su
 *   ausencia se nota. Soltarlo después de días obliga a explicar dónde estuvo.
 * - Lo que él encuentra (casquillo, sangre, bolsas, el cuerpo, el que está atado) y la policía
 *   cuando el barrio llega a 100.
 *
 * Nunca hay nada sexual con alguien tirado, dormido o atado: esas figuras no son `presentes` y
 * solo tienen las acciones de este archivo.
 */

/* ---------- consultas ---------- */

const HERIDO_AGUANTA = 4;
const DUERME = 240;
const HAMBRE_MIN = 100 / (4 * 1440);
const SED_MIN = 100 / (2 * 1440);
const NOCHE = (reloj: number): boolean => reloj >= 1320 || reloj < 300;

const enCasa = (e: Estado, lugar = e.lugar): boolean => lugarPorId(e.ciclo, lugar).zona === 'casa';
/** Solo en tu casa, tu coche o el callejón. */
export const lugarDeTiro = (e: Estado, lugar = e.lugar): boolean => enCasa(e, lugar) || lugar === 'coche' || lugar === 'callejon';
export const puedeDisparar = (e: Estado): boolean => e.mochila.arma && e.mochila.balas > 0 && lugarDeTiro(e);
export const puedeSedar = (e: Estado): boolean => e.mochila.pastillas > 0 && enCasa(e);
/** Él está tirado (herido) en algún cuarto. */
export const elTirado = (e: Estado): boolean => e.caidos.some((c) => c.id === 'el');
/** Él anda por ahí y puede ver u oír. */
const elActivo = (e: Estado): boolean => !elFuera(e) && !e.encierro?.dentro && e.final !== 'coma' && !elTirado(e);

export const caidosAqui = (e: Estado, lugar = e.lugar): Caido[] => e.caidos.filter((c) => c.lugar === lugar);
export const presosAqui = (e: Estado, lugar = e.lugar): Preso[] => (lugar === 'casa-sotano' ? e.presos : []);
export const bultosAqui = (e: Estado, lugar = e.lugar) => e.bultos.filter((b) => b.lugar === lugar);
export const sangreAqui = (e: Estado, lugar = e.lugar): boolean => e.sangre.some((x) => x.lugar === lugar);
export const casquilloAqui = (e: Estado, lugar = e.lugar): boolean => e.casquillos.includes(lugar);

/** Hay ropa manchada que meter en una bolsa. */
export const hayRopaManchada = (e: Estado): boolean => e.rastros.ropa || e.prendas.some((p) => p.mancha > 0 && ['piso', 'cama', 'buro', 'bano'].includes(p.sitio));

/** Una patrulla cerca: un disparo ahora la trae. */
export const policiaCerca = (e: Estado): boolean => ahora(e) < e.patrulla || e.barrio >= 70;

const nombreDe = (e: Estado, id: string): string => (id === 'el' ? e.nombre : (personas(e.ciclo).find((p) => p.id === id)?.nombre ?? 'Alguien'));
const rolDe = (e: Estado, id: string): string => {
  const p = personas(e.ciclo).find((x) => x.id === id);
  return p ? ROL_LABEL[p.rol].replace(/^su /, '') : '';
};
const delCirculo = (e: Estado, id: string): boolean => circuloDe(e.ciclo).some((p) => p.id === id);
const f = (e: Estado, t: string, p = '', l = ''): string => t.replaceAll('{n}', e.nombre).replaceAll('{p}', p).replaceAll('{l}', l);

/** Lo que traes en la mochila, en una línea. */
export function resumenMochila(e: Estado): string {
  const m = e.mochila;
  const cosas: string[] = [];
  if (m.arma) cosas.push(m.balas > 0 ? `pistola · ${m.balas} ${m.balas === 1 ? 'bala' : 'balas'}` : 'pistola sin balas');
  if (m.bolsas) cosas.push(`${m.bolsas} ${m.bolsas === 1 ? 'bolsa' : 'bolsas'}`);
  if (m.pastillas) cosas.push(`${m.pastillas} ${m.pastillas === 1 ? 'pastilla' : 'pastillas'}`);
  return cosas.join(' · ');
}

/** Las líneas de rastros que ves abajo. */
export function rastrosArma(e: Estado): string[] {
  const r: string[] = [];
  if (sangreAqui(e)) r.push(RASTROS_ARMA.sangreAqui);
  if (casquilloAqui(e)) r.push(RASTROS_ARMA.casquilloAqui);
  if (caidosAqui(e).some((c) => c.estado === 'muerto' && c.bolsas < 2)) r.push(RASTROS_ARMA.cuerpoAqui);
  if (e.bultos.length || e.caidos.some((c) => c.bolsas >= 2 && enCasa(e, c.lugar))) r.push(RASTROS_ARMA.bolsasEntrada);
  for (const p of e.presos) r.push(RASTROS_ARMA.preso.replaceAll('{p}', p.nombre).replaceAll('{h}', String(Math.round(p.hambre))).replaceAll('{s}', String(Math.round(p.sed))));
  if (e.barrio >= 5) r.push(RASTROS_ARMA.barrio.replaceAll('{b}', String(Math.round(e.barrio))));
  if (e.mochila.arma && policiaCerca(e)) r.push(RASTROS_ARMA.patrulla);
  return r;
}

/* ---------- la mochila: comprar y meter la ropa en bolsa ---------- */

type Cosa = 'arma' | 'balas' | 'bolsas' | 'pastillas';

/** Abre la mochila: lo que traes y lo que puedes conseguir. */
export function abrirMochila(e: Estado): Estado {
  const m = e.mochila;
  const lineas = [
    m.arma ? (m.balas > 1 ? MOCHILA.arma.replaceAll('{b}', String(m.balas)) : m.balas === 1 ? MOCHILA.armaUna : MOCHILA.sinBalas) : '',
    m.bolsas ? (m.bolsas === 1 ? MOCHILA.bolsaUna : MOCHILA.bolsas.replaceAll('{b}', String(m.bolsas))) : '',
    m.pastillas ? (m.pastillas === 1 ? MOCHILA.pastillaUna : MOCHILA.pastillas.replaceAll('{b}', String(m.pastillas))) : '',
  ].filter(Boolean);
  const precio = (n: number) => ` · $${n.toLocaleString('es-MX')}`;
  const opciones: OpcionS[] = [
    m.arma
      ? { id: 'balas', texto: MOCHILA.otraCaja.texto, detalle: MOCHILA.otraCaja.detalle + precio(ECONOMIA.balas) }
      : { id: 'arma', texto: MOCHILA.comprarArma.texto, detalle: MOCHILA.comprarArma.detalle + precio(ECONOMIA.arma) },
    { id: 'bolsas', texto: MOCHILA.comprarBolsas.texto, detalle: MOCHILA.comprarBolsas.detalle + precio(ECONOMIA.bolsas) },
    { id: 'pastillas', texto: MOCHILA.comprarPastillas.texto, detalle: MOCHILA.comprarPastillas.detalle + precio(ECONOMIA.pastillas) },
  ];
  if (hayRopaManchada(e)) opciones.push({ id: 'ropa', texto: MOCHILA.embolsarRopa.texto, detalle: MOCHILA.embolsarRopa.detalle, off: m.bolsas < 1 });
  opciones.push({ id: 'cerrar', texto: MOCHILA.cerrar });
  return ponerSituacion(e, { tipo: 'mochila', titulo: MOCHILA.titulo, texto: lineas.length ? lineas.join(' ') : MOCHILA.vacia, opciones, datos: {} });
}

/** Pagar algo de la mochila: abre «¿con qué pagas?». */
export function comprar(e: Estado, que: Cosa): Estado {
  const c = {
    arma: { concepto: MOCHILA.conceptoArma, monto: ECONOMIA.arma, lugar: 'banco', nombre: MOCHILA.nombreArma },
    balas: { concepto: MOCHILA.conceptoArma, monto: ECONOMIA.balas, lugar: 'banco', nombre: MOCHILA.nombreArma },
    bolsas: { concepto: MOCHILA.conceptoBolsas, monto: ECONOMIA.bolsas, lugar: 'fuera-tienda', nombre: MOCHILA.nombreBolsas },
    pastillas: { concepto: MOCHILA.conceptoPastillas, monto: ECONOMIA.pastillas, lugar: 'fuera-tienda', nombre: MOCHILA.nombrePastillas },
  }[que];
  return pedirPago(e, { ...c, tras: `mochila:${que}` });
}

/** Ya pagado: llega a la mochila. */
export function recibir(e: Estado, que: string): Estado {
  const m = e.mochila;
  switch (que) {
    case 'arma':
      return anotar({ ...e, mochila: { ...m, arma: true, balas: m.balas + 6 } }, MOCHILA.llegaArma);
    case 'balas':
      return anotar({ ...e, mochila: { ...m, balas: m.balas + 6 } }, MOCHILA.llegaCaja);
    case 'bolsas':
      return anotar({ ...e, mochila: { ...m, bolsas: m.bolsas + 10 } }, MOCHILA.llegaBolsas);
    case 'pastillas':
      return anotar({ ...e, mochila: { ...m, pastillas: m.pastillas + 4 } }, MOCHILA.llegaPastillas);
    default:
      return e;
  }
}

/** La ropa manchada a una bolsa: deja de ser rastro. La bolsa se queda donde estás (en la casa, a la vista). */
export function embolsarRopa(e: Estado): Estado {
  if (e.mochila.bolsas < 1) return anotar(e, MOCHILA.sinBolsas);
  let s: Estado = {
    ...e,
    mochila: { ...e.mochila, bolsas: e.mochila.bolsas - 1 },
    rastros: { ...e.rastros, ropa: false },
    prendas: e.prendas.map((p) => (p.mancha > 0 && ['piso', 'cama', 'buro', 'bano'].includes(p.sitio) ? { ...p, sitio: 'bolsa', lugar: null } : p)),
  };
  if (enCasa(s)) {
    const [x, id] = nuevoId(s, 'bulto');
    s = { ...x, bultos: [...x.bultos, { id, lugar: x.lugar, preguntado: false }] };
  }
  return anotar(avanzar(s, 3), MOCHILA.ropaEnBolsa);
}

/** Sacar las bolsas de ropa de este cuarto a la calle. */
export function sacarBolsas(e: Estado): Estado {
  if (!bultosAqui(e).length) return e;
  const s: Estado = { ...e, bultos: e.bultos.filter((b) => b.lugar !== e.lugar) };
  return anotar(avanzar(s, 5), NOCHE(e.reloj) ? BOLSAS.sacarNoche : BOLSAS.sacarDia);
}

/* ---------- el disparo ---------- */

/** El ruido de un tiro: él, los que anden en la zona, el barrio y la patrulla. */
function ruido(e: Estado, objetivo: string, rng: Rng): Estado {
  const lugar = e.lugar;
  const zona = zonaDe(e, lugar);
  const t = ahora(e);
  let s = e;
  const notas: string[] = [lugar === 'callejon' ? DISPARO.oyeCalle : lugar === 'coche' ? DISPARO.oyeCoche : DISPARO.oyeEdificio];
  // Él: si está en el cuarto lo ve todo; si está en la misma zona, lo oye.
  if (elActivo(s) && objetivo !== 'el') {
    const donde = tramoEl(s).lugar;
    if (donde === lugar && !s.puerta.tocando) {
      s = ajustar({ ...s, miedo: 100 }, { quiebre: 40, sospecha: 60 });
      s = registrar(s, { tipo: 'testimonio', lugar, hora: t, texto: `Te vio dispararle a ${nombreDe(s, objetivo)}`, persona: objetivo, peso: 30 });
      s = { ...s, barrio: clamp(s.barrio + 40) };
      notas.push(f(s, DISPARO.elVe));
    } else if (zonaDe(s, donde) === zona) {
      s = ajustar({ ...s, miedo: clamp(s.miedo + 15) }, { sospecha: 12 });
      s = encolar(s, 'mensaje', t + 1, null, { texto: f(s, DISPARO.elOye).replace(/^[^«]*«|»$/g, ''), de: 'el' });
    }
  }
  // Los que andan en la zona (y el que te sigue, si no es a él): lo vieron.
  const testigos = lugares(s.ciclo)
    .filter((l) => l.zona === zona)
    .flatMap((l) => presentes(s, l.id))
    .filter(({ p }) => p.id !== objetivo);
  if (s.pendiente && s.pendiente !== objetivo && !testigos.some(({ p }) => p.id === s.pendiente)) {
    const p = personas(s.ciclo).find((x) => x.id === s.pendiente);
    if (p) testigos.push({ p, hace: '' });
  }
  for (const { p } of testigos) s = verActo(s, { quien: p.id, nombre: p.nombre, acto: `dispararle a ${nombreDe(s, objetivo)}`, con: objetivo, lugar }, rng);
  // El barrio: en la casa se oye en todo el edificio; con la patrulla cerca, mucho peor.
  const sube = enCasa(s, lugar) ? 10 : 6;
  if (policiaCerca(s)) {
    s = { ...s, barrio: clamp(s.barrio + sube + 30) };
    notas.push(DISPARO.patrulla);
  } else s = { ...s, barrio: clamp(s.barrio + sube) };
  return anotar(s, notas.join(' '));
}

/** Se muere: queda el cuerpo en el cuarto. Si era él, su final; si era alguien con chat, su hilo se apaga. */
function morir(e: Estado, id: string, lugar: string): Estado {
  const t = ahora(e);
  const nombre = nombreDe(e, id);
  let s: Estado = { ...e, caidos: [...e.caidos.filter((c) => c.id !== id), { id, nombre, estado: 'muerto', lugar, desde: t, hasta: 0, bolsas: 0, preguntado: false }], presos: e.presos.filter((p) => p.id !== id) };
  if (id === 'el') return elFuera(s) ? s : morirEl(s);
  const c = s.contactos.find((x) => x.persona === id || x.id === id);
  if (c && !c.muerto) {
    s = morirContacto(s, c);
    s = { ...s, contactos: s.contactos.map((x) => (x.id === c.id ? { ...x, muerto: true, vence: null, demanda: null, congelado: false } : x)) };
    s = matarNodo(s, c.id);
  }
  if (!s.muertos.includes(id)) s = { ...s, muertos: [...s.muertos, id], pendiente: s.pendiente === id ? null : s.pendiente };
  s = matarNodo(s, id);
  // Si era de su gente, él pregunta al día siguiente.
  if (delCirculo(s, id) && elActivo(s)) s = encolar(s, 'mensaje', t + 1440, null, { texto: f(s, SOTANO.ausencia, nombre).replace(/^[^«]*«|»$/g, ''), de: 'el' });
  return s;
}

/** Disparar. `objetivo` es una persona (la que tienes cerca o te sigue) o 'el'. */
export function disparar(e: Estado, objetivo: string, rng: Rng = Math.random): Estado {
  if (!e.mochila.arma) return e;
  if (e.mochila.balas <= 0) return anotar(e, DISPARO.sinBalas);
  if (!lugarDeTiro(e)) return anotar(e, DISPARO.noAqui);
  const t = ahora(e);
  const lugar = e.lugar;
  const nombre = nombreDe(e, objetivo);
  let s: Estado = {
    ...e,
    mochila: { ...e.mochila, balas: e.mochila.balas - 1 },
    casquillos: e.casquillos.includes(lugar) ? e.casquillos : [...e.casquillos, lugar],
    sangre: [...e.sangre.filter((x) => x.lugar !== lugar), { lugar, vista: false }],
    pendiente: e.pendiente === objetivo ? null : e.pendiente,
    presos: e.presos.filter((p) => p.id !== objetivo),
  };
  s = ruido(s, objetivo, rng);
  // atado o dormido no se mueve: a quemarropa no falla
  const quieto = e.presos.some((p) => p.id === objetivo) || e.caidos.some((c) => c.id === objetivo && c.estado === 'sedado');
  const limpio = quieto || rng() < 0.62;
  if (limpio) {
    s = morir(s, objetivo, lugar);
    return anotar(s, `${f(s, objetivo === 'el' ? DISPARO.limpioEl : DISPARO.limpio, nombre)} ${DISPARO.casquillo}`);
  }
  s = { ...s, caidos: [...s.caidos.filter((c) => c.id !== objetivo), { id: objetivo, nombre, estado: 'herido', lugar, desde: t, hasta: t + HERIDO_AGUANTA, bolsas: 0, preguntado: false }] };
  return anotar(s, `${f(s, objetivo === 'el' ? DISPARO.heridoEl : DISPARO.herido, nombre)} ${DISPARO.casquillo}`);
}

/** Rematar al herido: otra bala, otro ruido. */
export function rematar(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const c = e.caidos.find((x) => x.id === id && x.estado === 'herido' && x.lugar === e.lugar);
  if (!c || !e.mochila.arma) return e;
  if (e.mochila.balas <= 0) return anotar(e, DISPARO.sinBalas);
  let s: Estado = { ...e, mochila: { ...e.mochila, balas: e.mochila.balas - 1 } };
  s = ruido(s, id, rng);
  s = morir(s, id, c.lugar);
  return anotar(s, DISPARO.rematar);
}

/** No lo remataste a tiempo: se arrastra a la calle (o él llega al hospital y no despierta). */
function escapa(e: Estado, c: Caido): Estado {
  let s: Estado = { ...e, caidos: e.caidos.filter((x) => x.id !== c.id) };
  if (c.id === 'el') {
    s = { ...s, final: 'coma', hospital: { dias: 0, pagaQuien: 'familia', visitas: 0, desde: ahora(s) }, barrio: clamp(s.barrio + 30) };
    return anotar(s, f(s, DISPARO.escapaEl));
  }
  const t = ahora(s);
  // Al hospital tres días; sale contando.
  s = { ...s, instanciadas: [...s.instanciadas.filter((i) => i.persona !== c.id), { persona: c.id, lugar: 'hospital', hasta: t + 4320, plan: null, oculto: true }], barrio: clamp(s.barrio + 40) };
  const [x, actoId] = nuevoId(s, 'acto');
  s = sembrarRumor(x, { actoId, acto: 'dispararle', con: c.id, lugar: c.lugar, hora: t, nodo: c.id, detenido: false });
  if (elActivo(s)) s = ajustar(s, { sospecha: 20, quiebre: 6 });
  return anotar(anotar(s, f(s, DISPARO.escapa, c.nombre)), f(s, DISPARO.hospital, c.nombre));
}

/* ---------- las pastillas ---------- */

/** Un vaso de agua con pastillas: se duerme donde esté. */
export function sedar(e: Estado, id: string): Estado {
  if (id === 'el' || e.mochila.pastillas < 1) return e.mochila.pastillas < 1 ? anotar(e, PASTILLAS.sinPastillas) : e;
  if (!enCasa(e)) return anotar(e, SOTANO.noEsAqui);
  if (elActivo(e) && tramoEl(e).lugar === e.lugar) return anotar(e, f(e, SOTANO.conEl));
  const t = ahora(e);
  const nombre = nombreDe(e, id);
  const s: Estado = {
    ...e,
    mochila: { ...e.mochila, pastillas: e.mochila.pastillas - 1 },
    pendiente: e.pendiente === id ? null : e.pendiente,
    caidos: [...e.caidos.filter((c) => c.id !== id), { id, nombre, estado: 'sedado', lugar: e.lugar, desde: t, hasta: t + DUERME, bolsas: 0, preguntado: false }],
  };
  return anotar(s, `${f(s, PASTILLAS.vaso, nombre)} ${PASTILLAS.cae}`);
}

/** Se le pasó la pastilla sin que lo ataras: se va, y algo sospecha de ti. */
function despierta(e: Estado, c: Caido, rng: Rng): Estado {
  let s: Estado = { ...e, caidos: e.caidos.filter((x) => x.id !== c.id), interes: { ...e.interes, [c.id]: Math.max(0, (e.interes[c.id] ?? 0) - 30) } };
  s = verActo(s, { quien: c.id, nombre: c.nombre, acto: 'drogarlo con un vaso de agua', con: c.id, lugar: c.lugar }, rng);
  return anotar(s, `${f(s, PASTILLAS.despierta, c.nombre)} ${f(s, PASTILLAS.sospecha, c.nombre)}`);
}

/* ---------- las bolsas y el cuerpo ---------- */

/** Una bolsa más encima del cuerpo (con dos ya no se ve qué es). */
export function embolsar(e: Estado, id: string): Estado {
  const c = e.caidos.find((x) => x.id === id && x.lugar === e.lugar && x.estado === 'muerto');
  if (!c || c.bolsas >= 2) return e;
  if (e.mochila.bolsas < 1) return anotar(e, MOCHILA.sinBolsas);
  const s: Estado = { ...e, mochila: { ...e.mochila, bolsas: e.mochila.bolsas - 1 }, caidos: e.caidos.map((x) => (x.id === id ? { ...x, bolsas: x.bolsas + 1 } : x)) };
  return anotar(avanzar(s, 4), c.bolsas === 0 ? BOLSAS.primera : BOLSAS.segunda);
}

/** Arrastrarlo al sótano (dormido o muerto, en bolsas o no). Hace ruido y tarda. */
export function arrastrar(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const c = e.caidos.find((x) => x.id === id && x.lugar === e.lugar && x.estado !== 'herido');
  if (!c || !enCasa(e) || e.lugar === 'casa-sotano') return e;
  let s: Estado = { ...e, lugar: 'casa-sotano', caidos: e.caidos.map((x) => (x.id === id ? { ...x, lugar: 'casa-sotano', preguntado: false } : x)) };
  if (elActivo(s) && enCasa(s, tramoEl(s).lugar) && rng() < 0.6) {
    s = ajustar(s, { sospecha: 6 });
    s = encolar(s, 'mensaje', ahora(s) + 1, null, { texto: f(s, SOTANO.ruidoEscalones).replace(/^[^«]*«|»$/g, ''), de: 'el' });
  }
  return anotar(avanzar(s, 8), c.bolsas >= 2 ? BOLSAS.bajar : SOTANO.arrastrar);
}

/** Sacar el cuerpo embolsado: de noche nadie se fija; de día, la vecina. En el callejón, al contenedor. */
export function sacarCuerpo(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const c = e.caidos.find((x) => x.id === id && x.lugar === e.lugar && x.estado === 'muerto' && x.bolsas >= 2);
  if (!c) return e;
  let s: Estado = { ...e, caidos: e.caidos.filter((x) => x.id !== id) };
  if (e.lugar === 'callejon') return anotar(avanzar(s, 6), BOLSAS.contenedor);
  if (NOCHE(e.reloj)) return anotar(avanzar(s, 12), BOLSAS.sacarNoche);
  s = anotar(avanzar(s, 12), BOLSAS.sacarDia);
  if (rng() < 0.45) s = anotar({ ...s, barrio: clamp(s.barrio + 20) }, BOLSAS.vecinoVe);
  return s;
}

/* ---------- el sótano ---------- */

/** Atarlo a la tubería con la boca tapada: ya no es testigo, es algo de la casa. */
export function atar(e: Estado, id: string): Estado {
  const c = e.caidos.find((x) => x.id === id && x.lugar === 'casa-sotano' && x.estado === 'sedado');
  if (!c || e.lugar !== 'casa-sotano') return e;
  const t = ahora(e);
  const contacto = e.contactos.find((x) => x.persona === id || x.id === id);
  const nodos = [id, contacto?.id].filter(Boolean);
  const s: Estado = {
    ...e,
    caidos: e.caidos.filter((x) => x.id !== id),
    presos: [...e.presos, { id, nombre: c.nombre, desde: t, duerme: c.hasta, despierto: false, cinta: true, forcejea: 0, hambre: 0, sed: 0, aviso: 0, pregunto: e.dia, reporte: false }],
    contactos: e.contactos.map((x) => (x.id === contacto?.id ? { ...x, congelado: true } : x)),
    rumores: e.rumores.map((r) => (nodos.includes(r.nodo) && !r.llego && !r.muerto ? { ...r, detenido: true } : r)),
  };
  return anotar(avanzar(s, 5), SOTANO.atar);
}

const cambiarPreso = (e: Estado, id: string, g: (p: Preso) => Preso): Estado => ({ ...e, presos: e.presos.map((p) => (p.id === id ? g(p) : p)) });

export type DarPreso = 'agua' | 'comida' | 'pastillas' | 'todas';
/** Agua, comida, agua con pastillas (lo vuelve a dormir) o el frasco entero. */
export function darAPreso(e: Estado, id: string, que: DarPreso): Estado {
  const p = e.presos.find((x) => x.id === id);
  if (!p || e.lugar !== 'casa-sotano') return e;
  const t = ahora(e);
  switch (que) {
    case 'agua':
      return anotar(avanzar(cambiarPreso(e, id, (x) => ({ ...x, sed: 0, aviso: x.hambre >= 60 ? x.aviso : 0 })), 4), SOTANO.agua);
    case 'comida':
      return anotar(avanzar(cambiarPreso(e, id, (x) => ({ ...x, hambre: 0, aviso: x.sed >= 60 ? x.aviso : 0 })), 10), SOTANO.comida);
    case 'pastillas':
      if (e.mochila.pastillas < 1) return anotar(e, PASTILLAS.sinPastillas);
      return anotar(cambiarPreso({ ...e, mochila: { ...e.mochila, pastillas: e.mochila.pastillas - 1 } }, id, (x) => ({ ...x, sed: 0, duerme: t + 10 + DUERME, despierto: false, forcejea: 0 })), SOTANO.aguaPastillas);
    case 'todas': {
      if (e.mochila.pastillas < 2) return anotar(e, PASTILLAS.sinPastillas);
      const s = morir({ ...e, mochila: { ...e.mochila, pastillas: 0 } }, id, 'casa-sotano');
      return anotar(s, SOTANO.todas);
    }
    default:
      return e;
  }
}

/** Quitarle la cinta: habla. Hay que decidir si lo dejas hablar, le tapas la boca o lo sueltas. */
export function quitarCinta(e: Estado, id: string, rng: Rng = Math.random): Estado {
  const p = e.presos.find((x) => x.id === id);
  if (!p || e.lugar !== 'casa-sotano') return e;
  const s = anotar(cambiarPreso(e, id, (x) => ({ ...x, cinta: false })), SOTANO.quitarCinta);
  return situacionHabla(s, id, rng);
}

function situacionHabla(e: Estado, id: string, rng: Rng): Estado {
  const p = e.presos.find((x) => x.id === id);
  if (!p) return e;
  const dice = p.despierto ? azar(rng() < 0.65 ? HABLA.ruega : HABLA.amenaza, rng) : '…';
  const quien = delCirculo(e, id) ? HABLA.circulo.replaceAll('{n}', e.nombre).replaceAll('{r}', rolDe(e, id)) : HABLA.nadie;
  return ponerSituacion(e, {
    tipo: 'preso',
    titulo: `🩹 ${p.nombre}`,
    texto: p.despierto ? `${dice} ${quien}` : `${p.nombre} sigue dormido. La boca le cuelga abierta.`,
    opciones: [
      { id: 'tapar', texto: HABLA.opciones.tapar.texto, detalle: HABLA.opciones.tapar.detalle },
      { id: 'escuchar', texto: HABLA.opciones.escuchar.texto, detalle: f(e, HABLA.opciones.escuchar.detalle), off: !p.despierto },
      { id: 'soltar', texto: HABLA.opciones.soltar.texto, detalle: HABLA.opciones.soltar.detalle },
    ],
    datos: { id },
  });
}

/** Volver a taparle la boca. */
export const taparBoca = (e: Estado, id: string): Estado => (e.presos.some((p) => p.id === id) ? anotar(cambiarPreso(e, id, (x) => ({ ...x, cinta: true })), SOTANO.taparBoca) : e);

/** Abre el «¿qué le dices antes de soltarlo?». */
export function pedirSoltar(e: Estado, id: string): Estado {
  const p = e.presos.find((x) => x.id === id);
  if (!p) return e;
  const o = SOLTAR.opciones;
  return ponerSituacion(e, {
    tipo: 'soltar',
    titulo: SOLTAR.titulo,
    texto: SOLTAR.texto.replaceAll('{p}', p.nombre),
    opciones: [
      { id: 'amenazar', texto: o.amenazar.texto, detalle: o.amenazar.detalle },
      { id: 'pagar', texto: o.pagar.texto, detalle: o.pagar.detalle, off: e.efectivo < 5000 },
      { id: 'nada', texto: o.nada.texto, detalle: o.nada.detalle },
      { id: 'quedarse', texto: o.quedarse.texto, detalle: o.quedarse.detalle },
    ],
    datos: { id },
  });
}

/** Lo sueltas: si habla, la policía; si estuvo días fuera, él pregunta dónde estuvo. */
function soltar(e: Estado, id: string, como: string, rng: Rng): Estado {
  const p = e.presos.find((x) => x.id === id);
  if (!p || como === 'quedarse') return e;
  const t = ahora(e);
  const dias = Math.floor((t - p.desde) / 1440);
  const contacto = e.contactos.find((x) => x.persona === id || x.id === id);
  let s: Estado = {
    ...e,
    presos: e.presos.filter((x) => x.id !== id),
    contactos: e.contactos.map((x) => (x.id === contacto?.id ? { ...x, congelado: false } : x)),
    efectivo: como === 'pagar' ? e.efectivo - 5000 : e.efectivo,
  };
  s = anotar(s, dias >= 1 ? `${SOTANO.soltar} ${SOTANO.soltarDias.replaceAll('{d}', String(dias))}` : SOTANO.soltar);
  const habla = rng() < (como === 'amenazar' ? 0.35 : como === 'pagar' ? 0.12 : 0.85);
  if (habla) {
    const [x, actoId] = nuevoId(s, 'acto');
    s = sembrarRumor(x, { actoId, acto: 'tenerlo atado en el sótano', con: id, lugar: 'casa-sotano', hora: t, nodo: id, detenido: false });
    s = { ...s, barrio: clamp(s.barrio + 50) };
    if (elActivo(s)) s = ajustar(s, { sospecha: 20, quiebre: 8 });
    s = anotar(s, SOTANO.habla.replaceAll('{p}', p.nombre));
  } else s = anotar(s, SOTANO.calla.replaceAll('{p}', p.nombre));
  if (dias >= 1 && delCirculo(s, id) && elActivo(s)) {
    const o = EXPLICAR.opciones;
    s = ponerSituacion(s, {
      tipo: 'explicar',
      titulo: EXPLICAR.titulo,
      texto: f(s, EXPLICAR.texto, p.nombre),
      opciones: [
        { id: 'fiesta', texto: o.fiesta.texto, detalle: o.fiesta.detalle },
        { id: 'hospital', texto: o.hospital.texto, detalle: o.hospital.detalle },
        { id: 'vieja', texto: o.vieja.texto, detalle: o.vieja.detalle },
      ],
      datos: { id, nombre: p.nombre },
    });
  }
  return s;
}

/** Le explicas a él dónde estuvo. */
function explicar(e: Estado, opcion: string, nombre: string, rng: Rng): Estado {
  const base = opcion === 'fiesta' ? 0.62 : opcion === 'hospital' ? 0.5 : 0.56;
  const cree = rng() < base - etapaDe(e) * 0.07;
  if (cree) return anotar(ajustar(e, { sospecha: -2 }), f(e, EXPLICAR.cree, nombre));
  const s = registrar(ajustar(e, { sospecha: 12 }), { tipo: 'rastro', lugar: 'casa-sotano', hora: ahora(e), texto: `Nadie sabe dónde estuvo ${nombre}` });
  return anotar(s, f(s, EXPLICAR.noCree, nombre));
}

/* ---------- lo que él encuentra ---------- */

/** Lo grave: el cuerpo o el que está atado. Grita, llama a la policía y la policía viene. */
function elEncuentra(e: Estado, texto: string): Estado {
  let s = ajustar({ ...e, miedo: 100 }, { quiebre: 45, sospecha: 100 });
  s = anotar(s, texto);
  s = { ...s, barrio: 100, barrioAviso: 100 };
  return cateo(s, true);
}

function hallazgos(e: Estado, rng: Rng): Estado {
  if (!elActivo(e) || e.puerta.tocando) return e;
  const l = tramoEl(e).lugar;
  const lugar = lugarPorId(e.ciclo, l).nombre.toLowerCase();
  const t = ahora(e);
  let s = e;
  if (s.casquillos.includes(l)) {
    s = { ...s, casquillos: s.casquillos.filter((x) => x !== l) };
    s = registrar(ajustar(s, { sospecha: 10 }), { tipo: 'rastro', lugar: l, hora: t, texto: HALLAZGO.evidenciaCasquillo });
    s = anotar(s, f(s, HALLAZGO.casquillo, '', lugar));
  }
  const sangre = s.sangre.find((x) => x.lugar === l && !x.vista);
  if (sangre) {
    s = { ...s, sangre: s.sangre.map((x) => (x.lugar === l ? { ...x, vista: true } : x)) };
    s = registrar(ajustar(s, { sospecha: 12, quiebre: 5 }), { tipo: 'rastro', lugar: l, hora: t, texto: HALLAZGO.evidenciaSangre });
    s = anotar(s, f(s, HALLAZGO.sangre, '', lugar));
  }
  for (const c of s.caidos.filter((x) => x.lugar === l)) {
    if (c.estado === 'sedado') {
      s = { ...s, caidos: s.caidos.filter((x) => x.id !== c.id) };
      s = anotar(ajustar(s, { sospecha: 30, quiebre: 12 }), f(s, HALLAZGO.sedado, c.nombre, lugar));
      continue;
    }
    if (c.bolsas < 2) return elEncuentra({ ...s, caidos: s.caidos.filter((x) => x.id !== c.id) }, f(s, HALLAZGO.cuerpo, c.nombre, lugar));
    if (!c.preguntado && !s.situacion) {
      s = { ...s, caidos: s.caidos.map((x) => (x.id === c.id ? { ...x, preguntado: true } : x)) };
      s = situacionBolsa(s, 'cuerpo', c.id, l === 'casa-sotano');
    }
  }
  const b = s.bultos.find((x) => x.lugar === l && !x.preguntado);
  if (b && !s.situacion) {
    s = { ...s, bultos: s.bultos.map((x) => (x.id === b.id ? { ...x, preguntado: true } : x)) };
    s = situacionBolsa(s, 'ropa', b.id, l === 'casa-sotano');
  }
  if (l === 'casa-sotano' && s.presos.length) {
    const p = s.presos[0];
    const s2 = soltarSinMas(s, p);
    return elEncuentra(s2, f(s2, HALLAZGO.preso, p.nombre));
  }
  return s;
}

/** Él lo desata y lo saca: va a hablar. */
function soltarSinMas(e: Estado, p: Preso): Estado {
  const t = ahora(e);
  const [x, actoId] = nuevoId({ ...e, presos: e.presos.filter((q) => q.id !== p.id), contactos: e.contactos.map((c) => (c.persona === p.id || c.id === p.id ? { ...c, congelado: false } : c)) }, 'acto');
  return sembrarRumor(x, { actoId, acto: 'tenerlo atado en el sótano', con: p.id, lugar: 'casa-sotano', hora: t, nodo: p.id, detenido: false });
}

function situacionBolsa(e: Estado, que: 'cuerpo' | 'ropa', id: string, sotano: boolean): Estado {
  const o = BOLSAS.opciones;
  return ponerSituacion(e, {
    tipo: 'bolsa',
    titulo: '🗑️',
    texto: f(e, sotano ? BOLSAS.preguntaSotano : BOLSAS.pregunta),
    opciones: [
      { id: 'basura', texto: o.basura.texto, detalle: o.basura.detalle },
      { id: 'regalar', texto: o.regalar.texto, detalle: o.regalar.detalle },
      { id: 'noToques', texto: o.noToques.texto, detalle: o.noToques.detalle },
    ],
    datos: { que, id },
    urgente: true,
  });
}

/** Le contestas por la bolsa. Si es un cuerpo y la levanta, se acabó. */
function contestarBolsa(e: Estado, opcion: string, que: string, id: string, rng: Rng): Estado {
  const et = etapaDe(e);
  if (que === 'ropa') {
    if (opcion === 'noToques') return anotar(ajustar(e, { sospecha: 6 }), f(e, BOLSAS.duda));
    return rng() < 0.88 - et * 0.04 ? anotar(e, f(e, BOLSAS.cree)) : anotar(ajustar(e, { sospecha: 5 }), f(e, BOLSAS.duda));
  }
  const c = e.caidos.find((x) => x.id === id);
  const abre = opcion === 'basura' ? 0.5 + et * 0.06 : opcion === 'regalar' ? 0.35 + et * 0.05 : 0.15 + et * 0.04;
  if (c && rng() < abre) return elEncuentra({ ...e, caidos: e.caidos.filter((x) => x.id !== id) }, `${f(e, BOLSAS.levanta)} ${f(e, HALLAZGO.cuerpo, c.nombre, lugarPorId(e.ciclo, c.lugar).nombre.toLowerCase())}`);
  if (opcion === 'noToques') return registrar(anotar(ajustar(e, { sospecha: 10 }), f(e, BOLSAS.duda)), { tipo: 'rastro', lugar: c?.lugar ?? e.lugar, hora: ahora(e), texto: 'Unas bolsas negras que pesan demasiado' });
  return anotar(e, f(e, BOLSAS.cree));
}

/* ---------- la policía ---------- */

/** Hay algo en la casa que no deberían ver. */
const hayEnCasa = (e: Estado): boolean =>
  e.caidos.some((c) => enCasa(e, c.lugar)) || e.presos.length > 0 || e.sangre.some((x) => enCasa(e, x.lugar)) || e.casquillos.some((l) => enCasa(e, l));

function cateo(e: Estado, hay = false): Estado {
  const o = BARRIO.opciones;
  return ponerSituacion(e, {
    tipo: 'cateo',
    titulo: BARRIO.cateoTitulo,
    texto: BARRIO.cateoTexto,
    opciones: [
      { id: 'pasar', texto: o.pasar.texto, detalle: o.pasar.detalle },
      { id: 'culpa', texto: f(e, o.culpa.texto), detalle: o.culpa.detalle, off: !puedeAcusar(e) || e.presos.length > 0 },
      { id: 'pagar', texto: o.pagar.texto, detalle: o.pagar.detalle, off: e.efectivo < ECONOMIA.mordida },
    ],
    datos: { hay },
    urgente: true,
  });
}

function resolverCateo(e: Estado, opcion: string, hay: boolean): Estado {
  const algo = hay || hayEnCasa(e);
  // limpiar lo de la casa (se lo llevan o se cierra el caso)
  const limpia = (x: Estado): Estado => ({ ...x, caidos: x.caidos.filter((c) => !enCasa(x, c.lugar)), sangre: x.sangre.filter((s) => !enCasa(x, s.lugar)), casquillos: x.casquillos.filter((l) => !enCasa(x, l)), bultos: [] });
  if (opcion === 'pagar' && e.efectivo >= ECONOMIA.mordida) return anotar({ ...e, efectivo: e.efectivo - ECONOMIA.mordida, barrio: 20, barrioAviso: 0 }, BARRIO.pagado);
  if (opcion === 'culpa' && puedeAcusar(e) && !e.presos.length) {
    const s = acusar(limpia({ ...e, barrio: 30, barrioAviso: 0 }), 'policia', 'agresiones', 96);
    return anotar(ajustar(s, { quiebre: 20 }), f(s, BARRIO.culpaEl));
  }
  if (!algo) return anotar({ ...e, barrio: 40, barrioAviso: 0 }, BARRIO.limpio);
  return anotar(nuevoCiclo(e), BARRIO.detenida);
}

/* ---------- el paso del minuto ---------- */

function pasoPresos(e: Estado, rng: Rng): Estado {
  if (!e.presos.length) return e;
  const t = ahora(e);
  let s = e;
  const enLaCasa = elActivo(s) && enCasa(s, tramoEl(s).lugar) && !s.enActo;
  for (const p0 of e.presos) {
    let p: Preso = { ...p0, hambre: Math.min(100, p0.hambre + HAMBRE_MIN), sed: Math.min(100, p0.sed + SED_MIN) };
    // despierta con la cinta y forcejea
    if (!p.despierto && t >= p.duerme) {
      p = { ...p, despierto: true, forcejea: t + 60 };
      s = anotar(s, SOTANO.despierta.replaceAll('{p}', p.nombre));
    } else if (p.despierto && t === p.forcejea) s = anotar(s, SOTANO.forcejeoCansa.replaceAll('{p}', p.nombre));
    // el ruido: forcejeando, o gritando sin cinta
    const hace = p.despierto && (t < p.forcejea || !p.cinta);
    if (hace && enLaCasa && rng() < (p.cinta ? 0.006 : 0.03)) {
      s = ajustar(s, { sospecha: 4 });
      s = encolar(s, 'mensaje', t + 1, null, { texto: f(s, SOTANO.ruidoAbajo).replace(/^[^«]*«|»$/g, ''), de: 'el' });
    }
    // hambre y sed: avisos y la muerte
    const peor = Math.max(p.hambre, p.sed);
    if (peor >= 100) {
      s = { ...s, presos: s.presos.map((x) => (x.id === p.id ? p : x)) };
      s = anotar(morir(s, p.id, 'casa-sotano'), SOTANO.muere.replaceAll('{p}', p.nombre));
      continue;
    }
    for (const u of [60, 85]) {
      if (peor >= u && p.aviso < u) {
        p = { ...p, aviso: u };
        s = anotar(s, (p.sed >= p.hambre ? SOTANO.sed : SOTANO.hambre).replaceAll('{p}', p.nombre));
      }
    }
    // su ausencia: si es de la gente de él, pregunta cada mañana; a los tres días, el reporte
    const dias = Math.floor((t - p.desde) / 1440);
    if (s.reloj === 540 && dias >= 1 && p.pregunto < s.dia) {
      p = { ...p, pregunto: s.dia };
      if (delCirculo(s, p.id) && elActivo(s)) {
        const texto = (dias === 1 ? SOTANO.ausencia : SOTANO.ausenciaDias).replaceAll('{n}', s.nombre).replaceAll('{p}', p.nombre).replaceAll('{d}', String(dias));
        s = encolar(ajustar(s, { sospecha: 3 * dias }), 'mensaje', t + 1, null, { texto: texto.replace(/^[^«]*«|»$/g, ''), de: 'el' });
      }
      if (dias >= 3 && !p.reporte) {
        p = { ...p, reporte: true };
        s = anotar({ ...s, barrio: clamp(s.barrio + (delCirculo(s, p.id) ? 15 : 10)) }, SOTANO.reporte.replaceAll('{p}', p.nombre));
      }
    }
    s = { ...s, presos: s.presos.map((x) => (x.id === p.id ? p : x)) };
  }
  return s;
}

/** El barrio: el olor, la patrulla, el mensaje de la policía y el cateo. */
function pasoBarrio(e: Estado, rng: Rng): Estado {
  const t = ahora(e);
  let s = e;
  // el olor de un cuerpo que no sacaste
  for (const c of s.caidos.filter((x) => x.estado === 'muerto')) {
    const horas = (t - c.desde) / 60;
    const cada = c.bolsas >= 2 ? 120 : 60;
    if (horas > (c.bolsas >= 2 ? 48 : 12) && t % cada === 0) {
      s = { ...s, barrio: clamp(s.barrio + 1) };
      if (Math.round(horas) === (c.bolsas >= 2 ? 50 : 14) && enCasa(s, c.lugar)) s = anotar(s, BARRIO.olor);
    }
  }
  // se va olvidando
  if (t % 360 === 0 && s.barrio > 0 && !s.caidos.some((c) => c.estado === 'muerto')) s = { ...s, barrio: Math.max(0, s.barrio - 1) };
  // la patrulla
  if (t % 60 === 0 && t >= s.patrulla && rng() < 0.08 + s.barrio / 250) s = { ...s, patrulla: t + 45 + Math.floor(rng() * 60) };
  // la policía escribe y, a los 100, toca
  if (s.barrio >= 60 && s.barrioAviso < 60) {
    s = { ...s, barrioAviso: 60 };
    s = anotar(escribirDe(s, 'policia', BARRIO.policiaEscribe), BARRIO.vecinos);
  }
  if (s.barrio >= 100 && s.barrioAviso < 100 && !s.situacion) s = cateo({ ...s, barrioAviso: 100 });
  if (s.barrio < 50 && s.barrioAviso) s = { ...s, barrioAviso: 0 };
  return s;
}

/** Paso del minuto: heridos, dormidos, presos, lo que él encuentra y el barrio. */
export function pasoArma(e: Estado, rng: Rng = Math.random): Estado {
  if (!e.caidos.length && !e.presos.length && !e.bultos.length && !e.casquillos.length && !e.sangre.length && e.barrio <= 0 && !e.mochila.arma) return e;
  const t = ahora(e);
  let s = e;
  for (const c of e.caidos) {
    if (c.estado === 'herido' && t >= c.hasta) s = escapa(s, c);
    else if (c.estado === 'sedado' && t >= c.hasta) s = despierta(s, c, rng);
  }
  s = pasoPresos(s, rng);
  s = hallazgos(s, rng);
  return pasoBarrio(s, rng);
}

/* ---------- las situaciones ---------- */

/** Las situaciones de este archivo (la mochila, la bolsa, el que está atado, soltarlo, explicar, el cateo). */
export function elegirArma(e: Estado, sit: Situacion, opcion: string, rng: Rng = Math.random): Estado {
  const d = sit.datos;
  const id = String(d.id ?? '');
  switch (sit.tipo) {
    case 'mochila':
      if (opcion === 'ropa') return embolsarRopa(e);
      if (opcion === 'arma' || opcion === 'balas' || opcion === 'bolsas' || opcion === 'pastillas') return comprar(e, opcion);
      return e;
    case 'bolsa':
      return contestarBolsa(e, opcion, String(d.que), id, rng);
    case 'preso':
      if (opcion === 'tapar') return taparBoca(e, id);
      if (opcion === 'soltar') return pedirSoltar(e, id);
      if (opcion === 'escuchar') {
        let s = e;
        if (elActivo(s) && enCasa(s, tramoEl(s).lugar) && rng() < 0.5) {
          s = ajustar(s, { sospecha: 8 });
          s = encolar(s, 'mensaje', ahora(s) + 1, null, { texto: f(s, SOTANO.ruidoAbajo).replace(/^[^«]*«|»$/g, ''), de: 'el' });
        }
        return situacionHabla(anotar(s, SOTANO.gritaSinCinta.replaceAll('{p}', e.presos.find((p) => p.id === id)?.nombre ?? '')), id, rng);
      }
      return e;
    case 'soltar':
      return soltar(e, id, opcion, rng);
    case 'explicar':
      return explicar(e, opcion, String(d.nombre ?? ''), rng);
    case 'cateo':
      return resolverCateo(e, opcion, !!d.hay);
    default:
      return e;
  }
}

/** Para limpiar la sangre y recoger el casquillo del cuarto donde estás. */
export const limpiarSangre = (e: Estado): Estado => (sangreAqui(e) ? anotar(avanzar({ ...e, sangre: e.sangre.filter((x) => x.lugar !== e.lugar) }, 20), RASTROS_ARMA.limpiar) : e);
export const recogerCasquillo = (e: Estado): Estado => (casquilloAqui(e) ? anotar({ ...e, casquillos: e.casquillos.filter((l) => l !== e.lugar) }, RASTROS_ARMA.recoger) : e);
