import { CRUCE, ENTRA, ESCALONES_PUERTA, MENTIRA_GASTADA, MENTIRAS_PUERTA, OPCIONES_PUERTA, SACARLO } from '../datos/textos-rutina-puerta-cuerpo';
import { LAVADO } from '../datos/textos-puerta-armario-bano';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, lugarPorId, personas, tramoActual, tramoEl } from './reacciones-del-mundo';
import { cancelar, encolar } from './cola-de-eventos';
import { registrar } from './tablero';
import { acumular, ahora, ajustar, anotar, azar, contar, ponerSituacion, puertaFresca } from './sistemas-estado';
import type { ErrorVestir, Rng } from './sistemas-estado';

/**
 * La puerta con seguro. Si él llega al cuarto y está echado, toca: cada toque suma 8 al anillo
 * y al llenarse sube un escalón (toca → golpea → forcejea → llama). A los 10 min la burbuja se
 * pone roja y llegan 3 mensajes; a los 15 min llega el cerrajero (prioridad 100, cancela los toques).
 * Mentirle compra minutos; a la tercera mentira, paciencia −40 y salta de escalón.
 * Abrir sin limpiar: +5 de sospecha por cada rastro. Sin ropa: +8 y quiebre +3.
 * Vestirte rápido deja errores (rastros de un solo uso).
 */

export const puedeSeguro = (e: Estado): boolean => lugarPorId(e.ciclo, e.lugar).privado && !e.tablero.confrontado && e.tablero.umbral < 100 && !miedoAEncierro(e);

/** Con 3 secuelas o más le da miedo que lo encierres: no lo dejes adentro con el seguro. */
export const miedoAEncierro = (e: Estado): boolean => (e.secuelas ?? 0) >= 3 && tramoEl(e).lugar === e.lugar;

export function echarSeguro(e: Estado): Estado {
  if (!puedeSeguro(e)) return anotar(e, e.tablero.umbral >= 100 ? 'No: ya te está esperando del otro lado para hablar.' : 'Aquí no se puede.');
  return contar({ ...e, puerta: { ...puertaFresca(), estado: 'seguro', lugar: e.lugar } }, 'seguros');
}

export const quitarSeguro = (e: Estado): Estado => (e.puerta.tocando ? e : { ...e, puerta: puertaFresca() });

/** Lo que él vería si entra ahora. */
export function rastrosActivos(e: Estado): string[] {
  const r: string[] = [];
  if (e.rastros.sabanas && e.lugar === 'casa-habitacion') r.push('las sábanas');
  if (e.rastros.ropa) r.push('ropa tirada');
  if (e.rastros.despeinada) r.push('tu pelo revuelto');
  if (e.rastros.olor > 20) r.push('el olor');
  if (e.cuerpo.manchas > 0) r.push('manchas en tu piel');
  if (e.cuerpo.adentro > 40 && e.cuerpo.desnuda) r.push(LAVADO.rastro);
  for (const x of e.cuerpo.errores) r.push(x);
  return r;
}

/** Paso 4 del tick: si llega con el seguro echado, toca; y la escalera de toques. */
export function pasoPuerta(e: Estado): Estado {
  const p = e.puerta;
  if (p.estado === 'abierta') return e;
  // Si te fuiste del cuarto, la puerta se queda como estaba y ya no es tuya.
  if (p.lugar !== e.lugar && !p.tocando) return { ...e, puerta: puertaFresca() };
  const t = ahora(e);
  const quiere = tramoEl(e).lugar === p.lugar;
  let s = e;
  if (p.estado === 'seguro' && quiere && !p.tocando) {
    s = { ...s, puerta: { ...p, tocando: true, desde: t, toques: 0, anillo: 0, escalon: 0, mentiras: 0, paciencia: 100, proximoToque: t, cerrajero: false } };
    s = anotar(s, ESCALONES_PUERTA[0].replaceAll('{n}', e.nombre));
  }
  const q = s.puerta;
  if (!q.tocando || q.desde === null) return s;
  const min = t - q.desde;
  // Si se tenía que ir y todavía no se enoja, se va.
  if (!quiere && q.escalon < 2) {
    s = acumular({ ...s, puerta: { ...q, tocando: false, desde: null } }, { intriga: 4 });
    s = cancelar(s, (x) => x.tipo === 'toque' && x.lugar === q.lugar);
    return anotar(s, `${e.nombre} deja de tocar y se va. Se queda con la duda.`);
  }
  if (min >= 10 && q.escalon < 3) {
    s = { ...s, puerta: { ...s.puerta, escalon: 3, anillo: 0 }, burbujaFija: { color: 'rojo', hasta: t + 30 }, senal: { ...s.senal, golpe: s.senal.golpe + 1 } };
    for (let i = 0; i < 3; i++) s = encolar(s, 'mensaje', t + i, null, { texto: azar(['Ábreme.', '¿Qué estás haciendo?', 'Contesta, ya.', 'Voy a llamar a alguien para que abra.']), de: 'el' });
    s = anotar(s, ESCALONES_PUERTA[3]);
  }
  if (min >= 15 && !s.puerta.cerrajero) {
    s = { ...s, puerta: { ...s.puerta, cerrajero: true, escalon: 4 } };
    s = encolar(s, 'cerrajero', t + 1, q.lugar);
    return anotar(s, ESCALONES_PUERTA[4]);
  }
  if (!s.puerta.cerrajero && t >= s.puerta.proximoToque) {
    s = encolar(s, 'toque', t, q.lugar);
    s = { ...s, puerta: { ...s.puerta, proximoToque: t + Math.max(1, 3 - s.puerta.escalon) } };
  }
  return s;
}

/** Un toque (evento de la cola). */
export function resolverToque(e: Estado): Estado {
  const p = e.puerta;
  if (!p.tocando) return e;
  let anillo = p.anillo + 8 * (1 + p.escalon * 0.5);
  let escalon = p.escalon;
  let s: Estado = { ...e, senal: { ...e.senal, golpe: e.senal.golpe + 1 } };
  if (anillo >= 100 && escalon < 3) {
    escalon += 1;
    anillo = 0;
    s = anotar(s, ESCALONES_PUERTA[escalon]);
  }
  return { ...s, puerta: { ...s.puerta, toques: p.toques + 1, anillo: Math.min(100, anillo), escalon } };
}

/** Mentirle por la puerta: compra minutos; la tercera ya no se la cree. */
export function mentirPuerta(e: Estado, cual: keyof typeof MENTIRAS_PUERTA): Estado {
  const p = e.puerta;
  if (!p.tocando) return contar(e, 'mentiras');
  const mentiras = p.mentiras + 1;
  e = contar(e, 'mentiras');
  if (mentiras >= 3) {
    const s = { ...e, puerta: { ...p, mentiras, paciencia: Math.max(0, p.paciencia - 40), escalon: Math.min(3, p.escalon + 1), anillo: 0 } };
    return anotar(ajustar(s, { rabia: 10, sospecha: 4 }), MENTIRA_GASTADA);
  }
  const s = { ...e, puerta: { ...p, mentiras, paciencia: Math.max(0, p.paciencia - 10), proximoToque: p.proximoToque + 4, anillo: Math.max(0, p.anillo - 20), desde: (p.desde ?? ahora(e)) + 2 } };
  return anotar(ajustar(s, { rabia: -3 }), MENTIRAS_PUERTA[cual]);
}

export type ModoAbrir = 'sucia' | 'desnuda' | 'limpia' | 'normal';

const ERRORES: readonly ErrorVestir[] = ['botones', 'costura', 'falta'];

/** Le abres. Él entra y mira todo. */
export function abrir(e: Estado, modo: ModoAbrir, rng: Rng = Math.random): Estado {
  const p = e.puerta;
  const t = ahora(e);
  let s: Estado = cancelar({ ...e, puerta: puertaFresca() }, (x) => (x.tipo === 'toque' || x.tipo === 'cerrajero') && x.lugar === p.lugar);
  const lineas: string[] = [];
  if (p.escalon >= 2) {
    lineas.push(ENTRA.grita);
    s = ajustar(s, { rabia: 15, sospecha: 6 });
  } else lineas.push(ENTRA.mira.replaceAll('{n}', e.nombre));
  // A quién escondiste.
  const otro = s.pendiente;
  if (otro) s = { ...s, escondido: otro };
  if (modo === 'limpia') {
    // Limpiarte y recoger toma tiempo: él espera más, y vestirte a prisa deja errores.
    const err = azar(ERRORES, rng);
    s = {
      ...s,
      rastros: { ...s.rastros, sabanas: false, ropa: false, despeinada: false },
      cuerpo: { ...s.cuerpo, manchas: 0, desnuda: false, errores: [...s.cuerpo.errores, err], marcados: false },
    };
    s = ajustar(s, { rabia: 5 });
    lineas.push(ENTRA.limpia.replaceAll('{n}', e.nombre));
  } else if (modo === 'desnuda') {
    s = ajustar(s, { sospecha: 8, quiebre: 3 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: 'Te encontró sin ropa con la puerta con seguro' });
    lineas.push(ENTRA.desnuda.replaceAll('{n}', e.nombre));
  } else {
    const r = rastrosActivos(s);
    if (r.length) {
      s = ajustar(s, { sospecha: 5 * r.length });
      s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: `Al abrir: ${r.join(', ')}` });
      if (s.cuerpo.manchas > 0) lineas.push(ENTRA.manchas);
      lineas.push(ENTRA.rastro.replaceAll('{r}', r.join(', ')));
    }
    s = { ...s, cuerpo: { ...s.cuerpo, desnuda: false } };
  }
  s = anotar(s, lineas.join(' '));
  if (s.escondido) s = situacionEntro(s);
  return s;
}

/** El cerrajero abre (prioridad 100): entra él y ve lo que haya. */
export function resolverCerrajero(e: Estado, rng: Rng = Math.random): Estado {
  if (!e.puerta.tocando) return e;
  const modo: ModoAbrir = e.cuerpo.desnuda || e.enActo ? 'desnuda' : 'sucia';
  let s = abrir(e, modo, rng);
  s = ajustar(s, { sospecha: 10, rabia: 10 });
  s = { ...s, senal: { ...s.senal, entra: s.senal.entra + 1, entraCon: 'cerrajero' } };
  return anotar(s, ENTRA.cerrajero);
}

/** Él ya entró y el otro está escondido: ¿cómo te lo sacas de encima? */
export function situacionEntro(e: Estado): Estado {
  const o = (k: keyof typeof SACARLO) => ({ id: k, texto: SACARLO[k].texto, detalle: SACARLO[k].detalle });
  return ponerSituacion(e, {
    tipo: 'entro',
    titulo: '🚪 Ya entró',
    texto: `${e.nombre} está en el cuarto. El otro sigue escondido.`,
    opciones: [o('tienda'), o('caminar'), o('quedarse'), o('tiendaSeguir'), o('sale')],
    datos: {},
    urgente: true,
  });
}

/** Lo mandas a algún lado (un desvío en su rutina). */
function mandar(e: Estado, min: number, lugar: string, hace: string, act: 'tienda' | 'caminar' | 'ronda'): Estado {
  const t = ahora(e);
  const tr = tramoActual(e);
  const mods = { ...e.rutinaMods, alargues: { ...e.rutinaMods.alargues } };
  if (tr && !tr.desvio) mods.alargues[tr.clave] = (mods.alargues[tr.clave] ?? 0) + min;
  mods.desvios = [...mods.desvios, { id: `pt${e.n + 1}`, de: t, a: t + min, lugar, hace, act, secreto: false }].slice(-30);
  return { ...e, n: e.n + 1, rutinaMods: mods };
}

/** Sacártelo de encima. */
export function sacarlo(e: Estado, op: keyof typeof SACARLO, rng: Rng = Math.random): Estado {
  const p = personas(e.ciclo).find((x) => x.id === e.escondido);
  const nombreP = p?.nombre ?? 'el otro';
  const f = (x: string) => x.replaceAll('{n}', e.nombre).replaceAll('{p}', nombreP);
  let s = e;
  const t = ahora(e);
  switch (op) {
    case 'tienda':
      s = mandar(s, 25, 'fuera-tienda', 'fue a la tienda por lo que le pediste', 'tienda');
      s = acumular({ ...s, escondido: null, pendiente: null }, { intriga: 4 });
      return anotar(s, f(CRUCE.vuelveBolsa));
    case 'caminar':
      s = mandar(s, 40, 'fuera-calle', 'salió a caminar contigo', 'caminar');
      s = avanzar({ ...s, escondido: null, pendiente: null }, 40);
      return anotar(s, f(CRUCE.caminar));
    case 'quedarse':
      s = mandar(s, 15, s.lugar, 'ronda el cuarto abriendo cajones', 'ronda');
      if (rng() < 0.25 + s.sospecha / 400) {
        s = ajustar({ ...s, escondido: null, pendiente: null }, { sospecha: 25, quiebre: 8, rabia: 20 });
        s = registrar(s, { tipo: 'cruce', lugar: s.lugar, hora: t, texto: `Encontró a ${nombreP} en el clóset`, persona: p?.id });
        return anotar(s, f(CRUCE.encuentra));
      }
      return anotar({ ...s, escondido: null, pendiente: null }, f(CRUCE.ronda));
    case 'tiendaSeguir':
      // Se va a la tienda; el otro se queda. Cuando vuelva, si hay seguro, tendrá que tocar.
      s = mandar(s, 25, 'fuera-tienda', 'fue a la tienda por lo que le pediste', 'tienda');
      return anotar({ ...s, escondido: null }, OPCIONES_PUERTA.seguir.detalle);
    case 'sale':
    default:
      if (rng() < 0.35 + s.sospecha / 300) {
        s = ajustar({ ...s, escondido: null, pendiente: null }, { sospecha: 20, quiebre: 6 });
        s = registrar(s, { tipo: 'cruce', lugar: s.lugar, hora: t, texto: `Se topó con ${nombreP} en el pasillo`, persona: p?.id });
        return anotar(s, f(CRUCE.visto));
      }
      return anotar(acumular({ ...s, escondido: null, pendiente: null }, { intriga: 5 }), f(CRUCE.libre));
  }
}
