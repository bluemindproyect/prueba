import { CASO, PESO_EVIDENCIA, PREGUNTAS_DIARIAS, UMBRALES_CASO } from '../datos/textos-telefono-contactos-caso';
import type { Estado } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { ahora, ajustar, anotar, azar, nuevoId } from './sistemas-estado';
import type { Evidencia, Rng, TipoEvidencia } from './sistemas-estado';

/**
 * El tablero de él: cómo arma el caso. Cada evidencia es una ficha con peso; entre fichas
 * compatibles se tienden hilos. La certeza es la suma de los pesos de las fichas hiladas
 * (0 a 100), menos lo que se enfrió y lo que se contradijo.
 *
 * Pesos: boleto 12 · rastro 10 · foto 20 · testimonio 25 · hora contradicha 15 · cruce 30.
 * Hilo: mismo lugar y a menos de 6 h; el testimonio cierra hilo con cualquier ficha del mismo acto.
 * Una ficha que ya cerró un hilo cuenta aunque su pareja se rompa: así romper una ficha baja la
 * certeza exactamente en su peso.
 */

const SEIS_H = 360;

export interface NuevaEvidencia {
  tipo: TipoEvidencia;
  lugar: string;
  hora: number;
  texto: string;
  persona?: string;
  actoId?: string;
  /** si no se da, el de la tabla */
  peso?: number;
}

const compatibles = (a: Evidencia, b: Evidencia): boolean => {
  if (a.rota || b.rota || a.id === b.id) return false;
  if ((a.tipo === 'testimonio' || b.tipo === 'testimonio') && a.actoId && a.actoId === b.actoId) return true;
  return a.lugar === b.lugar && Math.abs(a.hora - b.hora) < SEIS_H;
};

/** Los hilos vivos: pares de fichas compatibles. */
export function hilos(e: Pick<Estado, 'evidencias'>): [Evidencia, Evidencia][] {
  const out: [Evidencia, Evidencia][] = [];
  const l = e.evidencias;
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (compatibles(l[i], l[j])) out.push([l[i], l[j]]);
  return out;
}

/** La certeza de él, de 0 a 100. */
export function certeza(e: Pick<Estado, 'evidencias' | 'tablero'>): number {
  const suma = e.evidencias.filter((x) => !x.rota && x.hilada).reduce((t, x) => t + x.peso, 0);
  return Math.max(0, Math.min(100, Math.round(suma - e.tablero.enfriado - e.tablero.contradicciones)));
}

/** Marca como hiladas las fichas que hoy tienen pareja (y se quedan así). */
function hilar(e: Estado): Estado {
  const conHilo = new Set<string>();
  for (const [a, b] of hilos(e)) {
    conHilo.add(a.id);
    conHilo.add(b.id);
  }
  if (![...conHilo].some((id) => !e.evidencias.find((x) => x.id === id)?.hilada)) return e;
  return { ...e, evidencias: e.evidencias.map((x) => (conHilo.has(x.id) ? { ...x, hilada: true } : x)) };
}

/** Dos evidencias del mismo acto que no cuadran en lugar u hora: −15. */
function contradicciones(e: Estado, nueva: Evidencia): Estado {
  if (!nueva.actoId) return e;
  const choca = e.evidencias.some((x) => x.id !== nueva.id && !x.rota && x.actoId === nueva.actoId && (x.lugar !== nueva.lugar || Math.abs(x.hora - nueva.hora) > 60));
  if (!choca) return e;
  const s = { ...e, tablero: { ...e.tablero, contradicciones: e.tablero.contradicciones + 15 } };
  return anotar(s, CASO.contradice.replaceAll('{n}', e.nombre));
}

/** Entra una ficha al tablero. */
export function registrar(e: Estado, n: NuevaEvidencia): Estado {
  const [s0, id] = nuevoId(e, 'f');
  const ev: Evidencia = {
    id,
    tipo: n.tipo,
    peso: n.peso ?? PESO_EVIDENCIA[n.tipo],
    lugar: n.lugar,
    hora: n.hora,
    persona: n.persona,
    actoId: n.actoId,
    texto: n.texto,
    rota: false,
    falsa: n.tipo === 'falsa',
    hilada: false,
  };
  let s: Estado = { ...s0, evidencias: [...s0.evidencias, ev].slice(-60), tablero: { ...s0.tablero, ultimaEvidencia: ahora(s0) } };
  s = contradicciones(s, ev);
  s = hilar(s);
  return revisarUmbral(s);
}

/** Romper una ficha (limpiar el rastro, el boleto, borrar la foto): baja su peso exacto. */
export function romper(e: Estado, id: string): Estado {
  const f = e.evidencias.find((x) => x.id === id);
  if (!f || f.rota || f.tipo === 'testimonio') return e;
  const s: Estado = { ...e, evidencias: e.evidencias.map((x) => (x.id === id ? { ...x, rota: true } : x)) };
  return anotar(revisarUmbral(s), CASO.romper);
}

/** Meter una ficha falsa (una coartada de un plan compartido que justifica el lugar). */
export function falsificar(e: Estado, lugar: string, hora: number, texto: string): Estado {
  return anotar(registrar(e, { tipo: 'falsa', lugar, hora, texto }), CASO.falsa);
}

/** El contacto retira su testimonio: −25 y le cuesta 40 de lealtad. */
export function retirarTestimonio(e: Estado, id: string): Estado {
  const f = e.evidencias.find((x) => x.id === id && x.tipo === 'testimonio' && !x.rota);
  if (!f) return e;
  const c = e.contactos.find((x) => x.id === f.persona || x.persona === f.persona);
  let s: Estado = { ...e, evidencias: e.evidencias.map((x) => (x.id === id ? { ...x, rota: true } : x)) };
  if (c) s = { ...s, contactos: s.contactos.map((x) => (x.id === c.id ? { ...x, lealtad: Math.max(0, x.lealtad - 40) } : x)) };
  return anotar(revisarUmbral(s), CASO.comprar.replaceAll('{c}', c?.nombre ?? 'el contacto'));
}

/** Umbrales: la burbuja cambia de color, preguntas diarias, vigila la puerta, confrontación. */
function revisarUmbral(e: Estado): Estado {
  const c = certeza(e);
  const u = [...UMBRALES_CASO].reverse().find((x) => c >= x.desde);
  const nivel = u?.desde ?? 0;
  if (nivel === e.tablero.umbral) return e;
  let s: Estado = { ...e, tablero: { ...e.tablero, umbral: nivel }, senal: { ...e.senal, golpe: e.senal.golpe + 1 } };
  if (nivel > e.tablero.umbral && u) s = anotar(s, u.texto.replaceAll('{n}', e.nombre));
  if (nivel >= 100 && !s.tablero.confrontado) {
    // La confrontación bloquea la puerta: ya no se puede echar el seguro.
    s = encolar({ ...s, puerta: { ...s.puerta, estado: s.puerta.estado === 'seguro' ? 'cerrada' : s.puerta.estado } }, 'confrontacion', ahora(s), null);
  }
  return s;
}

/** Paso diario del tablero: se enfría tras 3 días sin evidencia; pregunta a diario desde 50. */
export function pasoTablero(e: Estado, rng: Rng = Math.random): Estado {
  let s = e;
  const t = ahora(e);
  if (e.reloj === 0 && e.tablero.ultimoDiaEnfriado !== e.dia) {
    s = { ...s, tablero: { ...s.tablero, ultimoDiaEnfriado: e.dia } };
    if (t - e.tablero.ultimaEvidencia >= 3 * 1440 && certeza(s) > 0) {
      s = anotar({ ...s, tablero: { ...s.tablero, enfriado: s.tablero.enfriado + 2 } }, CASO.enfria.replaceAll('{n}', e.nombre));
      s = revisarUmbral(s);
    }
  }
  // Desde la duda sostenida, una pregunta al día (a las 21:00).
  if (certeza(s) >= 50 && e.reloj === 21 * 60 && s.tablero.ultimaPregunta !== e.dia) {
    s = { ...s, tablero: { ...s.tablero, ultimaPregunta: e.dia } };
    s = encolar(s, 'mensaje', t, null, { texto: azar(PREGUNTAS_DIARIAS, rng), de: 'el' });
  }
  return s;
}

/** Provocar el cierre cuando ya tienes la coartada lista. */
export function provocarCierre(e: Estado): Estado {
  const falsas = e.evidencias.filter((x) => x.falsa && !x.rota).length;
  const c = certeza(e);
  const lista = falsas >= 1 && c < 75;
  let s: Estado = { ...e, tablero: { ...e.tablero, confrontado: true } };
  if (lista) {
    s = ajustar(s, { sospecha: -30, confianza: 20, tierno: 20 });
    s = { ...s, evidencias: s.evidencias.map((x) => ({ ...x, rota: true })), tablero: { ...s.tablero, enfriado: 0, contradicciones: 0, umbral: 0, confrontado: false } };
    return anotar(s, CASO.coartadaBien.replaceAll('{n}', e.nombre));
  }
  s = ajustar(s, { sospecha: 40, quiebre: 15, rabia: 40 });
  return anotar(s, CASO.coartadaMal.replaceAll('{n}', e.nombre));
}
