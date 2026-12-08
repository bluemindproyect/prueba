import { RED } from '../datos/textos-telefono-contactos-caso';
import type { Estado } from './reacciones-del-mundo';
import { lugarPorId } from './reacciones-del-mundo';
import { registrar } from './tablero';
import { ahora, ajustar, anotar, azar, nuevoId } from './sistemas-estado';
import type { Rng, Rumor } from './sistemas-estado';

/**
 * La red de chismes: lo que alguien vio viaja de boca en boca hasta él.
 * - Flechas: su hermano y su mejor amigo tienen 3 (a él y entre ellos); el compañero 1 (a él).
 *   Los demás pasan el chisme a alguien de su círculo.
 * - Cada 20 min salta una flecha y pierde 10 de exactitud. Con menos de 40 llega adornado y sin nombre.
 * - Un nodo con lealtad alta (80+) lo retiene. Un nodo comprado o muerto lo corta.
 * - Al llegar a él entra al tablero como testimonio con peso = exactitud × 0.25.
 * - Si le llegan dos versiones del mismo acto que no cuadran: −15 (contradicción, en el tablero).
 */

export const EL = 'daniel';
const SALTO_MIN = 20;
const PIERDE = 10;

/** A quién le pasa los chismes cada quien (ids de persona o de contacto; `daniel` es él). */
export function flechasDe(e: Estado, nodo: string): string[] {
  if (nodo === 'hermano') return [EL, 'amigo', 'companero'];
  if (nodo === 'amigo') return [EL, 'hermano', 'companero'];
  if (nodo === 'companero') return [EL];
  if (nodo === 'yo') return [EL];
  const c = e.contactos.find((x) => x.id === nodo || x.persona === nodo);
  if (c && c.flechas.length) return c.flechas;
  // Los desconocidos del gym le cuentan al amigo; los del trabajo, al compañero; los demás, al hermano.
  const lugar = c?.vio?.lugar ?? '';
  if (lugar.startsWith('gym')) return ['amigo'];
  if (lugar.startsWith('trabajo')) return ['companero'];
  return ['hermano'];
}

const lealtadDe = (e: Estado, nodo: string): number => e.contactos.find((x) => x.id === nodo || x.persona === nodo)?.lealtad ?? 50;
const nodoMuerto = (e: Estado, nodo: string): boolean => e.muertos.includes(nodo) || !!e.contactos.find((x) => (x.id === nodo || x.persona === nodo) && x.muerto);

/** Empieza un chisme en `nodo` (quien lo vio). `detenido`: lo guarda hasta que se le acabe la paciencia. */
export function sembrarRumor(e: Estado, r: { actoId: string; acto: string; con: string | null; lugar: string; hora: number; nodo: string; detenido?: boolean; exactitud?: number; propio?: boolean }): Estado {
  const [s, id] = nuevoId(e, 'r');
  const rumor: Rumor = {
    id,
    actoId: r.actoId,
    acto: r.acto,
    con: r.con,
    lugar: r.lugar,
    hora: r.hora,
    nodo: r.nodo,
    exactitud: r.exactitud ?? 100,
    saltos: 0,
    proximo: ahora(e) + SALTO_MIN,
    visitados: [r.nodo],
    propio: !!r.propio,
    muerto: false,
    llego: false,
    detenido: !!r.detenido,
  };
  return { ...s, rumores: [...s.rumores, rumor].slice(-40) };
}

/** Suelta los chismes que guardaba un nodo (se le acabó la paciencia). */
export const soltarRumores = (e: Estado, nodo: string): Estado => ({ ...e, rumores: e.rumores.map((r) => (r.nodo === nodo && r.detenido && !r.muerto ? { ...r, detenido: false, proximo: ahora(e) } : r)) });

/** Un nodo muere: lo que tenía detenido o en camino por él se muere con él. */
export function matarNodo(e: Estado, nodo: string): Estado {
  const nombre = e.contactos.find((x) => x.id === nodo || x.persona === nodo)?.nombre ?? '';
  const tenia = e.rumores.some((r) => r.nodo === nodo && !r.llego && !r.muerto);
  const s: Estado = { ...e, rumores: e.rumores.map((r) => (r.nodo === nodo && !r.llego ? { ...r, muerto: true } : r)) };
  return tenia ? anotar(s, RED.muere.replaceAll('{c}', nombre)) : s;
}

/** Comprar un nodo: le pagas para que no lo pase. La cadena se corta ahí. */
export function comprarNodo(e: Estado, rumorId: string): Estado {
  const r = e.rumores.find((x) => x.id === rumorId);
  if (!r || r.llego || r.muerto) return e;
  const nombre = e.contactos.find((x) => x.id === r.nodo || x.persona === r.nodo)?.nombre ?? 'él';
  return anotar({ ...e, rumores: e.rumores.map((x) => (x.id === rumorId ? { ...x, muerto: true } : x)) }, RED.comprar.replaceAll('{c}', nombre));
}

/** Sembrar tu versión: sale de ti con exactitud 80 hacia el nodo que elijas y llega antes. */
export function sembrarVersion(e: Estado, rumorId: string, nodo: string, lugar: string): Estado {
  const r = e.rumores.find((x) => x.id === rumorId);
  if (!r) return e;
  const nombre = e.contactos.find((x) => x.id === nodo || x.persona === nodo)?.nombre ?? nodo;
  let s = sembrarRumor(e, { actoId: r.actoId, acto: `${r.acto} (tu versión)`, con: null, lugar, hora: r.hora, nodo, exactitud: 80, propio: true });
  // La tuya sale ya.
  const nuevo = s.rumores[s.rumores.length - 1];
  s = { ...s, rumores: s.rumores.map((x) => (x.id === nuevo.id ? { ...x, proximo: ahora(e) } : x)) };
  return anotar(s, RED.sembrar.replaceAll('{c}', nombre));
}

/** Acelerar: le pides al nodo que se lo cuente ya (tú decides cuándo llega). */
export function acelerar(e: Estado, rumorId: string): Estado {
  const r = e.rumores.find((x) => x.id === rumorId);
  if (!r || r.llego || r.muerto) return e;
  const nombre = e.contactos.find((x) => x.id === r.nodo || x.persona === r.nodo)?.nombre ?? '';
  return anotar({ ...e, rumores: e.rumores.map((x) => (x.id === rumorId ? { ...x, detenido: false, proximo: ahora(e), visitados: [...x.visitados, 'acelerado'] } : x)) }, RED.acelerar.replaceAll('{c}', nombre));
}

/** El chisme llega a él: entra al tablero. */
function llega(e: Estado, r: Rumor): Estado {
  const adornado = r.exactitud < 40;
  const texto = adornado ? RED.adorno : r.acto;
  let s = registrar(e, {
    tipo: 'testimonio',
    lugar: r.lugar,
    hora: r.hora,
    texto,
    persona: adornado ? undefined : (r.con ?? undefined),
    actoId: r.actoId,
    peso: Math.round(r.exactitud * 0.25),
  });
  // Tu versión baja lo que él cree; la de los demás lo quiebra un poco.
  if (!r.propio) s = ajustar(s, { sospecha: Math.round(r.exactitud / 10), quiebre: adornado ? 0.5 : 1.5 });
  s = { ...s, flechasVivas: [...s.flechasVivas, { de: r.nodo, a: EL, hasta: ahora(e) + 30 }].slice(-12) };
  return anotar(s, RED.llega.replaceAll('{n}', e.nombre).replaceAll('{t}', texto));
}

/** Paso de la red (parte del paso 7): cada chisme vencido salta una flecha. */
export function pasoRumores(e: Estado, rng: Rng = Math.random): Estado {
  const t = ahora(e);
  let s: Estado = { ...e, flechasVivas: e.flechasVivas.filter((f) => f.hasta > t) };
  for (const r0 of e.rumores) {
    const r = s.rumores.find((x) => x.id === r0.id);
    if (!r || r.muerto || r.llego || r.detenido || r.proximo > t) continue;
    if (nodoMuerto(s, r.nodo)) {
      s = { ...s, rumores: s.rumores.map((x) => (x.id === r.id ? { ...x, muerto: true } : x)) };
      continue;
    }
    // Alguien leal (o quien está metido en el acto) se lo guarda, salvo que se lo pidas tú.
    const acelerado = r.visitados.includes('acelerado');
    const metido = r.con && (r.nodo === r.con || s.contactos.find((c) => c.id === r.nodo)?.persona === r.con);
    if (!acelerado && !r.propio && r.saltos > 0 && (lealtadDe(s, r.nodo) >= 80 || metido)) {
      const nombre = s.contactos.find((x) => x.id === r.nodo || x.persona === r.nodo)?.nombre ?? '';
      s = anotar({ ...s, rumores: s.rumores.map((x) => (x.id === r.id ? { ...x, detenido: true } : x)) }, RED.retiene.replaceAll('{c}', nombre));
      continue;
    }
    const opciones = flechasDe(s, r.nodo).filter((x) => !r.visitados.includes(x) && !nodoMuerto(s, x));
    if (!opciones.length) {
      s = { ...s, rumores: s.rumores.map((x) => (x.id === r.id ? { ...x, muerto: true } : x)) };
      continue;
    }
    const a = acelerado || opciones.includes(EL) ? EL : azar(opciones, rng);
    if (a === EL) {
      s = { ...s, rumores: s.rumores.map((x) => (x.id === r.id ? { ...x, llego: true } : x)) };
      s = llega(s, r);
      continue;
    }
    // Salta a otro nodo: pierde exactitud; si ya no llega a 40, pierde el nombre.
    const exactitud = Math.max(0, r.exactitud - PIERDE);
    s = {
      ...s,
      rumores: s.rumores.map((x) => (x.id === r.id ? { ...x, nodo: a, exactitud, saltos: x.saltos + 1, proximo: t + SALTO_MIN, visitados: [...x.visitados, a], con: exactitud < 40 ? null : x.con } : x)),
      flechasVivas: [...s.flechasVivas, { de: r.nodo, a, hasta: t + 30 }].slice(-12),
    };
  }
  return s;
}

/** Para la pantalla: los chismes que siguen vivos. */
export const rumoresVivos = (e: Estado): Rumor[] => e.rumores.filter((r) => !r.muerto && !r.llego);

/** Nombre de un nodo para la pantalla. */
export function nombreNodo(e: Estado, nodo: string, personasNombre: (id: string) => string | undefined): string {
  if (nodo === EL) return e.nombre;
  if (nodo === 'yo') return 'Tú';
  return e.contactos.find((x) => x.id === nodo)?.nombre ?? personasNombre(nodo) ?? nodo;
}

/** Nombre corto de un lugar (para el texto del chisme). */
export const lugarCorto = (e: Estado, id: string): string => lugarPorId(e.ciclo, id).nombre.toLowerCase();
