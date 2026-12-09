import { ASCENSOR, ASCENSOR_LINEAS, ASCENSOR_OPCIONES } from '../datos/textos-rutina-puerta-cuerpo';
import {
  CARTERA,
  CARTERA_OPCIONES,
  CASA,
  CASA_CUARTO,
  CASA_LLEGADA,
  CASA_SALIDA,
  DONDE_CARTERA,
  GYM,
  GYM_ENTRADA,
  GYM_LLAMADA,
  GYM_RECOGIDA,
  GYM_REGRESO,
  HACE_GYM,
  HACE_NOCHE,
  MOTIVOS_NOCHE,
  NOCHE,
  NOCHE_DESPEDIDA,
  NOCHE_REGRESO,
  NOCHE_SOLA,
  SALIDA_NOTAS,
  TITULO_SALIDA,
} from '../datos/textos-salidas';
import type { TextoOpcion } from '../datos/textos-salidas';
import type { Actividad } from '../datos/datos-lugares-personas-y-tiempos';
import type { Estado } from './reacciones-del-mundo';
import { avanzar, elFuera, hora, ir, personas, tramoActual, zonaDe } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { asegurarRoommates, contacto, roommatesDe, verActo } from './contactos';
import { chatAbierto, mandarFoto } from './telefono';
import { registrar } from './tablero';
import { ahora, ajustar, anotar, azar, clamp, contar, nuevoId, ponerSituacion } from './sistemas-estado';
import type { OpcionS, Rng, TipoSituacion } from './sistemas-estado';

/**
 * LAS SALIDAS
 * ===========
 * - La noche sin él (cada tres días, a las 20:00): la despedida, la casa sola y el regreso.
 *   Él escribe, puede volver antes, y compara lo que ve con lo que le contaste.
 * - La casa del otro: al llegar a su dormitorio, los roommates te ven entrar; él te escribe
 *   mientras estás ahí; al salir, la ropa se lleva su olor.
 * - El gym como fachada: él te deja, te llama a media salida y pasa por ti a la hora dicha.
 *   Hay que volver antes y llegar con el cuerpo creíble.
 * - Su cartera: la deja en la mesa mientras se baña o se viste. Sacar, reponer, esconderla
 *   (lo retrasa al salir), dejarle una nota o llevártela.
 * - El ascensor del hotel: un encuentro de segundos, piso por piso, con cámara.
 */

/* ---------- comunes ---------- */

type Marcas = Partial<Record<'n' | 'p' | 'r' | 'h' | 'm' | 'd' | 'k', string | number>>;

function con(t: string, e: Estado, m: Marcas = {}): string {
  let x = t.replaceAll('{n}', e.nombre);
  for (const [k, v] of Object.entries(m)) if (v !== undefined) x = x.replaceAll(`{${k}}`, String(v));
  return x;
}

const op = (id: string, t: TextoOpcion, e: Estado, m: Marcas = {}, off = false): OpcionS => ({ id, texto: con(t.texto, e, m), detalle: con(t.detalle, e, m), off });
const nota = (e: Estado, k: keyof typeof SALIDA_NOTAS, m: Marcas = {}): Estado => anotar(e, con(SALIDA_NOTAS[k], e, m));
const nombreDe = (e: Estado, id: string): string => personas(e.ciclo).find((x) => x.id === id)?.nombre ?? '';
const pesos = (n: number): string => `$${Math.round(n).toLocaleString('es-MX')}`;
const horaAbs = (abs: number): string => hora(((abs % 1440) + 1440) % 1440);
const enCasa = (e: Estado): boolean => zonaDe(e, e.lugar) === 'casa';
const libre = (e: Estado): boolean => !elFuera(e) && !e.encierro && !e.final;

/** Mete un desvío en su rutina y devuelve su id. */
function desviar(e: Estado, de: number, a: number, lugar: string, hace: string, act: Actividad): [Estado, string] {
  const [s, id] = nuevoId(e, 'sal');
  const t = ahora(e);
  return [{ ...s, rutinaMods: { ...s.rutinaMods, desvios: [...s.rutinaMods.desvios.filter((x) => x.a > t - 2880), { id, de, a, lugar, hace, act, secreto: false }] } }, id];
}
const moverDesvio = (e: Estado, id: string, de: number, a: number): Estado => ({ ...e, rutinaMods: { ...e.rutinaMods, desvios: e.rutinaMods.desvios.map((d) => (d.id === id ? { ...d, de, a } : d)) } });

/** Alarga el tramo que corre ahora (para la cartera escondida). */
function retrasar(e: Estado, min: number): Estado {
  const tr = tramoActual(e);
  if (!tr || tr.desvio) return e;
  return { ...e, rutinaMods: { ...e.rutinaMods, alargues: { ...e.rutinaMods.alargues, [tr.clave]: (e.rutinaMods.alargues[tr.clave] ?? 0) + min } } };
}

/** Un mensaje de él en un rato. */
const leEscribe = (e: Estado, en: number, texto: string): Estado => encolar(e, 'mensaje', en, null, { texto, de: 'el' });

/* =====================================================================
   1. LA NOCHE SIN ÉL
   ===================================================================== */

function empezarNoche(e: Estado, rng: Rng): Estado {
  const t = ahora(e);
  const motivo = MOTIVOS_NOCHE[e.dia % MOTIVOS_NOCHE.length];
  const sale = t + 15;
  const vuelve = t + 360; // a las 02:00
  const [s0, desvio] = desviar(e, sale, vuelve, motivo.lugar, HACE_NOCHE[motivo.id as keyof typeof HACE_NOCHE] ?? HACE_NOCHE.turno, motivo.act);
  const temprano = rng() < 0.1 + e.sospecha / 300;
  const s: Estado = {
    ...s0,
    noche: { fase: 'despedida', motivo: motivo.id, sale, vuelve, dicha: vuelve, proximaPregunta: sale + 50, vasos: false, musica: false, fotoCasa: false, ultimoAviso: false, desvio, temprano, limpiar: false, recibir: null },
  };
  return ponerSituacion(s, {
    tipo: 'noche-despedida',
    titulo: TITULO_SALIDA.nocheDespedida,
    texto: con(NOCHE.despedida, s, { m: motivo.texto, h: horaAbs(vuelve) }),
    opciones: (['horaFalsa', 'olvido', 'besar', 'sinHora'] as const).map((k) => op(k, NOCHE_DESPEDIDA[k], s)),
    datos: {},
  });
}

function pasoNoche(e: Estado, rng: Rng): Estado {
  const t = ahora(e);
  const n = e.noche;
  if (!n) {
    // Cada tres días, a las ocho de la noche, él tiene algo afuera.
    if (e.reloj === 1200 && e.dia % 3 === 0 && libre(e) && !e.fachada && zonaDe(e, tramoActual(e)?.lugar ?? '') === 'casa') return empezarNoche(e, rng);
    return e;
  }
  let s = e;
  // Sale: la casa queda sola.
  if (n.fase === 'despedida' && t >= n.sale) {
    s = { ...s, noche: { ...n, fase: 'sola' } };
    s = anotar(s, NOCHE.sola);
    s = leEscribe(s, t + 30, azar(NOCHE.pregunta, rng));
    return ponerSituacion(s, { tipo: 'noche-sola', titulo: TITULO_SALIDA.nocheSola, texto: NOCHE.sola, opciones: (['corto', 'fotoCasa', 'musica', 'invitar'] as const).map((k) => op(k, NOCHE_SOLA[k], s)), datos: {} });
  }
  if (n.fase !== 'sola') return s;
  // Él pregunta cada tanto. Con la música alta, no lo oyes.
  if (t >= n.proximaPregunta) {
    s = { ...s, noche: { ...n, proximaPregunta: t + 70 + Math.floor(rng() * 40) } };
    if (n.musica) s = nota(ajustar(s, { sospecha: 3, intriga: 2 }), 'sinOir');
    else s = leEscribe(s, t, azar(NOCHE.pregunta, rng));
  }
  const n2 = s.noche;
  if (!n2) return s;
  // Vuelve antes, sin avisar: la llave gira.
  if (n2.temprano && t >= n2.vuelve - 60) return regresa(anotar(s, NOCHE.temprano), true);
  // Diez minutos antes: «ya voy».
  if (!n2.temprano && !n2.ultimoAviso && t >= n2.vuelve - 10) {
    s = { ...s, noche: { ...n2, ultimoAviso: true } };
    s = leEscribe(s, t, 'Ya voy.');
    return ponerSituacion(s, { tipo: 'noche-regreso', titulo: TITULO_SALIDA.nocheRegreso, texto: NOCHE.yaVoy, opciones: (['puerta', 'recogido', 'amiga', 'dormir'] as const).map((k) => op(k, NOCHE_REGRESO[k], s)), datos: {}, urgente: true });
  }
  if (t >= n2.vuelve) return regresa(s, false);
  return s;
}

/** Entra a la casa: ve lo que quedó y lo compara con lo que le contaste. */
function regresa(e: Estado, temprano: boolean): Estado {
  const n = e.noche;
  if (!n) return e;
  const t = ahora(e);
  let s: Estado = { ...e, noche: null, rutinaMods: { ...e.rutinaMods, desvios: e.rutinaMods.desvios.map((d) => (d.id === n.desvio ? { ...d, a: Math.min(d.a, t) } : d)) } };
  // Si alguien anda contigo en la casa: la noche entera se vuelve una escena de rabia.
  if (s.pendiente && enCasa(s)) {
    s = anotar(ajustar(s, { rabia: 25, sospecha: 25, quiebre: 8, confianza: -20 }), con(NOCHE.cruce, s, { p: nombreDe(s, s.pendiente) }));
    return registrar(s, { tipo: 'cruce', lugar: s.lugar, hora: t, texto: 'Lo encontró en la casa la noche que no estaba', persona: s.pendiente ?? undefined });
  }
  let r = { ...s.rastros };
  // Lo que limpiaste antes del «ya voy».
  if (n.limpiar || n.recibir === 'recogido') r = { ...r, sabanas: false, ropa: false };
  const vistos: string[] = [];
  if (r.sabanas) vistos.push('las sábanas revueltas');
  if (r.ropa) vistos.push('ropa tirada');
  if (r.olor > 5) vistos.push('un olor que no es de la casa');
  if (r.despeinada) vistos.push('tu pelo revuelto');
  if (n.vasos && n.recibir !== 'amiga') vistos.push('dos vasos en la mesa');
  let golpe = vistos.length * 5;
  if (n.recibir === 'puerta') golpe = Math.round(golpe / 2);
  if (n.recibir === 'dormir' && (r.despeinada || r.olor > 5)) golpe += 8;
  if (n.fotoCasa && vistos.length) golpe += 6;
  if (temprano) golpe += 4;
  s = { ...s, rastros: r };
  s = anotar(s, con(NOCHE.llega, s));
  if (n.recibir) s = nota(s, n.recibir);
  if (n.limpiar || n.recibir === 'recogido') s = nota(ajustar(s, { sospecha: 2 }), 'cansada');
  if (vistos.length) {
    s = anotar(ajustar(s, { sospecha: golpe, intriga: 4 }), con(NOCHE.rastros, s, { r: vistos.join(', ') }));
    // La hora que quedó dicha la repite al día siguiente.
    if (n.dicha) s = leEscribe(s, (s.dia + 1) * 1440 + 600, con(NOCHE.dichaRepite, s, { h: horaAbs(n.dicha) }).replace(/[«»]/g, ''));
  } else s = anotar(ajustar(s, { confianza: 4 }), con(NOCHE.limpio, s));
  return s;
}

function elegirNoche(e: Estado, tipo: TipoSituacion, opcion: string): Estado {
  const n = e.noche;
  if (!n) return e;
  if (tipo === 'noche-despedida') {
    switch (opcion) {
      case 'horaFalsa': {
        const vuelve = n.vuelve + 90;
        const s = moverDesvio({ ...e, noche: { ...n, vuelve, dicha: vuelve } }, n.desvio, n.sale, vuelve);
        return nota(s, 'horaFalsa', { h: horaAbs(vuelve) });
      }
      case 'olvido':
        return nota(ajustar({ ...e, noche: { ...n, proximaPregunta: n.sale + 120 } }, { confianza: 2 }), 'olvido');
      case 'besar':
        return nota(ajustar(e, { confianza: 6, tierno: 5 }), 'besar');
      default:
        // Sin hora: pregunta más seguido y puede volver cuando quiera.
        return nota({ ...e, noche: { ...n, dicha: null, proximaPregunta: n.sale + 25, temprano: n.temprano || e.sospecha > 30 } }, 'sinHora');
    }
  }
  if (tipo === 'noche-sola') {
    switch (opcion) {
      case 'corto':
        return nota(ajustar(e, { confianza: 2 }), 'corto');
      case 'fotoCasa':
        return nota(ajustar({ ...e, noche: { ...n, fotoCasa: true } }, { confianza: 5, sospecha: -2 }), 'fotoCasa');
      case 'musica':
        return nota({ ...e, noche: { ...n, musica: true } }, 'musica');
      default:
        return nota({ ...e, noche: { ...n, limpiar: true, vasos: true } }, 'invitar');
    }
  }
  // El regreso: cómo lo recibes (se ve al entrar).
  const recibir = opcion as 'puerta' | 'recogido' | 'amiga' | 'dormir';
  return { ...e, noche: { ...n, recibir, vasos: recibir === 'amiga' ? true : n.vasos } };
}

/* =====================================================================
   2. LA CASA DEL OTRO
   ===================================================================== */

/** El dueño de la casa donde estás (o null si no es la casa de nadie). */
function dueñoDe(e: Estado, lugar: string): string | null {
  const z = zonaDe(e, lugar);
  return z.startsWith('casa-') ? z.slice(5) : null;
}

const nombresRoommates = (e: Estado, de: string): string => roommatesDe(de).join(' y ');

function llegasACasa(e: Estado, de: string): Estado {
  const p = personas(e.ciclo).find((x) => x.id === de);
  if (!p) return e;
  let s = asegurarRoommates(e, p);
  const r = nombresRoommates(s, de);
  s = { ...s, visita: { de, saludo: null, llegada: ahora(s), roommates: roommatesDe(de), escribio: false, silencio: false } };
  return ponerSituacion(s, {
    tipo: 'casa-llegada',
    titulo: con(TITULO_SALIDA.casaLlegada, s, { p: p.nombre }),
    texto: `${con(CASA.llegada, s, { p: p.nombre, r })} ${con(CASA.cuarto, s, { p: p.nombre })}`,
    opciones: (['nombre', 'directo', 'baja', 'cuarto'] as const).map((k) => op(k, CASA_LLEGADA[k], s)),
    datos: { de },
  });
}

function salesDeCasa(e: Estado): Estado {
  const v = e.visita;
  if (!v) return e;
  const p = nombreDe(e, v.de);
  const r = nombresRoommates(e, v.de);
  let s = e;
  if (v.silencio) s = nota(s, 'devuelves');
  // Los roommates te ven salir y a qué hora.
  s = { ...s, contactos: s.contactos.map((c) => (c.id.startsWith(`rm-${v.de}-`) ? { ...c, historial: [...c.historial, `Te vio salir a las ${hora(s.reloj)}`].slice(-12) } : c)) };
  return ponerSituacion(s, {
    tipo: 'casa-salida',
    titulo: con(TITULO_SALIDA.casaSalida, s, { p }),
    texto: `${con(CASA.salida, s, { r })} ${CASA.olor}`,
    opciones: (['cambiarme', 'cafe', 'directo', 'dejarAlgo'] as const).map((k) => op(k, CASA_SALIDA[k], s)),
    datos: { de: v.de },
  });
}

function pasoCasa(e: Estado): Estado {
  const v = e.visita;
  if (!v || v.escribio || dueñoDe(e, e.lugar) !== v.de) return e;
  // A los veinte minutos te escribe él.
  if (ahora(e) - v.llegada < 20 || !chatAbierto(e) || elFuera(e)) return e;
  const s: Estado = { ...e, visita: { ...v, escribio: true } };
  return ponerSituacion(s, {
    tipo: 'casa-cuarto',
    titulo: con(TITULO_SALIDA.casaCuarto, s, { p: nombreDe(s, v.de) }),
    texto: `${con(CASA.vecinos, s, { p: nombreDe(s, v.de) })} ${con(CASA.daniel, s)}`,
    opciones: (['enCasa', 'pared', 'silencio', 'irme'] as const).map((k) => op(k, CASA_CUARTO[k], s)),
    datos: { de: v.de },
  });
}

function elegirCasa(e: Estado, tipo: TipoSituacion, opcion: string, rng: Rng): Estado {
  const v = e.visita;
  const de = v?.de ?? '';
  const p = nombreDe(e, de);
  const r = nombresRoommates(e, de);
  const t = ahora(e);
  if (tipo === 'casa-llegada' && v) {
    let s: Estado = { ...e, visita: { ...v, saludo: opcion as 'nombre' | 'directo' | 'baja' | 'cuarto' } };
    switch (opcion) {
      case 'nombre':
        return nota(ajustar(s, { intriga: 3 }), 'casaNombre', { r });
      case 'directo':
        return nota(ajustar(s, { intriga: 1 }), 'casaDirecto', { r });
      case 'baja':
        return nota(ajustar(s, { intriga: 2 }), 'casaBaja', { p, r });
      default:
        s = nota(s, 'casaCuartoNota');
        // Uno se asoma: te ve en su cuarto y lo cuenta.
        if (rng() < 0.4) {
          const id = `rm-${de}-0`;
          const c = contacto(s, id);
          if (c) s = verActo(s, { quien: id, nombre: c.nombre, acto: `en el cuarto de ${p}`, con: de, lugar: s.lugar }, rng);
        }
        return s;
    }
  }
  if (tipo === 'casa-cuarto') {
    switch (opcion) {
      case 'enCasa': {
        let s = contar(e, 'mentiras');
        // Cualquier ruido lo rompe: la música de él.
        if (rng() < 0.35) return anotar(ajustar(s, { sospecha: 10, intriga: 5 }), con(CASA.ruido, s, { p }));
        s = nota(ajustar(s, { confianza: 2 }), 'enCasaBien');
        return s;
      }
      case 'pared':
        return mandarFoto(e, 'techo', null, rng);
      case 'silencio':
        return nota(ajustar(v ? { ...e, visita: { ...v, silencio: true } } : e, { sospecha: 3 }), 'silencio');
      default:
        // Te vas antes de que llame.
        return salesDeCasa(e);
    }
  }
  // La salida: la ropa se lleva su olor.
  let s: Estado = { ...e, visita: null };
  const olor = (n: number): Estado => ({ ...s, rastros: { ...s.rastros, olor: clamp(s.rastros.olor + n) } });
  switch (opcion) {
    case 'cambiarme':
      s = olor(6);
      return nota(s, 'cambiarte');
    case 'cafe':
      s = olor(12);
      return nota(ajustar(s, { sospecha: -2 }), 'cafe');
    case 'directo':
      s = olor(35);
      return nota(ajustar(s, { sat: 3 }), 'directo');
    default:
      s = olor(30);
      s = { ...s, interes: { ...s.interes, [de]: (s.interes[de] ?? 0) + 10 } };
      return nota(s, 'dejarAlgo');
  }
}

/* =====================================================================
   3. EL GYM COMO FACHADA
   ===================================================================== */

/** Se puede pedir: está contigo en casa, de día, sin otra salida encima. */
export const puedeGym = (e: Estado): boolean => libre(e) && !e.fachada && !e.noche && enCasa(e) && e.reloj >= 420 && e.reloj <= 1080 && zonaDe(e, tramoActual(e)?.lugar ?? '') === 'casa';

/** Le pides que te lleve: te deja en el gym y la hora de la recogida queda puesta. */
export function pedirGym(e: Estado): Estado {
  if (!puedeGym(e)) return e;
  let s = ir(e, 'gym-vestidor');
  const t = ahora(s);
  const recoge = t + 240;
  const [s1, desvio] = desviar(s, recoge - 15, recoge + 15, 'gym-sala', HACE_GYM.recoger, 'manejar');
  s = { ...s1, fachada: { fase: 'entrada', recoge, cambiada: false, porAtras: false, caminadora: 0, entrenadorComenta: false, esperando: false, entro: t, llamada: t + 100, llamo: false, creible: 0, desvio } };
  s = anotar(s, con(GYM.pedir, s));
  return ponerSituacion(s, { tipo: 'gym-entrada', titulo: TITULO_SALIDA.gymEntrada, texto: con(GYM.entrada, s), opciones: (['porAtras', 'sinCambiar', 'cuatroHoras', 'masTarde'] as const).map((k) => op(k, GYM_ENTRADA[k], s)), datos: {} });
}

const enGym = (e: Estado): boolean => zonaDe(e, e.lugar) === 'gym';

function pasoGym(e: Estado): Estado {
  const f = e.fachada;
  if (!f) return e;
  const t = ahora(e);
  let s = e;
  // Te fuiste del gym: andas fuera.
  if (f.fase === 'entrada' && !enGym(s)) s = { ...s, fachada: { ...f, fase: 'fuera' } };
  const f2 = s.fachada;
  if (!f2) return s;
  // Te llama a media salida.
  if (!f2.llamo && t >= f2.llamada) {
    s = { ...s, fachada: { ...f2, llamo: true } };
    if (enGym(s)) return nota(ajustar(s, { confianza: 1 }), 'enGymLlama');
    return ponerSituacion(s, { tipo: 'gym-llamada', titulo: TITULO_SALIDA.gymLlamada, texto: con(GYM.llamada, s), opciones: (['caminadora', 'pulsera', 'silenciar', 'irme'] as const).map((k) => op(k, GYM_LLAMADA[k], s)), datos: {}, urgente: true });
  }
  // Llega por ti.
  if (t >= f2.recoge) {
    if (!enGym(s)) {
      // No estabas: pregunta en la recepción. La coartada se rompe.
      s = { ...s, fachada: null };
      s = anotar(ajustar(s, { sospecha: 14, quiebre: 4, rabia: 6 }), `${con(GYM.tarde, s)} ${GYM.coartadaRota}`);
      return registrar(s, { tipo: 'hora', lugar: 'gym-sala', hora: t, texto: 'No estaba en el gym a la hora de la recogida' });
    }
    const huele = s.rastros.olor > 10 && f2.creible < 2;
    const texto = [con(GYM.recogida, s), huele ? con(GYM.olorBajo, s) : '', f2.entrenadorComenta ? con(GYM.entrenador, s) : ''].filter(Boolean).join(' ');
    s = { ...s, fachada: { ...f2, fase: 'recogida', recoge: Number.MAX_SAFE_INTEGER } };
    return ponerSituacion(s, { tipo: 'gym-recogida', titulo: TITULO_SALIDA.gymRecogida, texto, opciones: (['rutina', 'besar', 'cansada', 'regano'] as const).map((k) => op(k, GYM_RECOGIDA[k], s)), datos: {}, urgente: true });
  }
  return s;
}

/** Vuelves al gym después de andar fuera: hay que llegar creíble. */
function regresasAlGym(e: Estado): Estado {
  const f = e.fachada;
  if (!f || f.fase !== 'fuera') return e;
  const s: Estado = { ...e, fachada: { ...f, fase: 'regreso' } };
  return ponerSituacion(s, { tipo: 'gym-regreso', titulo: TITULO_SALIDA.gymRegreso, texto: GYM.regreso, opciones: (['mojarme', 'pesas', 'frotar', 'principal'] as const).map((k) => op(k, GYM_REGRESO[k], s)), datos: {} });
}

function elegirGym(e: Estado, tipo: TipoSituacion, opcion: string, rng: Rng): Estado {
  const f = e.fachada;
  if (!f) return e;
  const con2 = (x: Partial<typeof f>): Estado => ({ ...e, fachada: { ...f, ...x } });
  if (tipo === 'gym-entrada') {
    switch (opcion) {
      case 'porAtras':
        return nota(con2({ cambiada: true, porAtras: true, creible: f.creible + 1 }), 'porAtras');
      case 'sinCambiar':
        return nota(con2({ cambiada: false }), 'sinCambiar');
      case 'cuatroHoras':
        return nota(ajustar(e, { confianza: 3 }), 'cuatroHoras');
      default: {
        const recoge = f.recoge + 60;
        return nota(ajustar(moverDesvio(con2({ recoge }), f.desvio, recoge - 15, recoge + 15), { intriga: 3 }), 'masTarde');
      }
    }
  }
  if (tipo === 'gym-llamada') {
    switch (opcion) {
      case 'caminadora':
        return f.caminadora >= 1 ? nota(ajustar(con2({ caminadora: f.caminadora + 1 }), { sospecha: 6 }), 'caminadoraOtra') : nota(ajustar(con2({ caminadora: 1 }), { confianza: 2 }), 'caminadora');
      case 'pulsera':
        return nota(ajustar(e, { confianza: 4 }), 'pulsera');
      case 'silenciar':
        return nota(ajustar(e, { sospecha: 4, intriga: 3 }), 'silenciar');
      default:
        return nota(ir(e, 'gym-vestidor'), 'irmeGym');
    }
  }
  if (tipo === 'gym-regreso') {
    switch (opcion) {
      case 'mojarme':
        return nota(con2({ creible: f.creible + 1 }), 'mojarme');
      case 'pesas': {
        const s = avanzar(con2({ creible: f.creible + 2 }), 30);
        return nota({ ...s, rastros: { ...s.rastros, olor: clamp(s.rastros.olor - 10) } }, 'pesas');
      }
      case 'frotar':
        return nota(con2({ creible: f.creible + 2 }), 'frotar');
      default:
        return nota(con2({ entrenadorComenta: rng() < 0.5 }), 'principal');
    }
  }
  // La recogida: lo que le cuentas en el coche.
  let s: Estado = { ...e, fachada: null };
  s = { ...s, rutinaMods: { ...s.rutinaMods, desvios: s.rutinaMods.desvios.map((d) => (d.id === f.desvio ? { ...d, a: Math.min(d.a, ahora(s)) } : d)) } };
  const creible = f.creible >= 2 && f.cambiada;
  const comenta = f.entrenadorComenta;
  switch (opcion) {
    case 'rutina':
      s = creible ? nota(ajustar(s, { confianza: 4 }), 'rutinaBien') : nota(ajustar(s, { sospecha: 5 }), 'rutinaMal');
      if (comenta) s = ajustar(s, { sospecha: 6 });
      break;
    case 'besar':
      s = nota(ajustar(s, { confianza: 3, sospecha: s.rastros.olor > 10 ? 6 : 0 }), 'besoGym');
      if (comenta) s = ajustar(s, { sospecha: 6 });
      break;
    case 'cansada':
      s = nota(ajustar(s, { intriga: 2, sospecha: comenta ? 6 : 0 }), 'cansadaGym');
      break;
    default:
      // El regaño explica lo que haya dicho el entrenador.
      s = nota(ajustar(s, { intriga: 1 }), 'regano');
  }
  if (!f.cambiada) s = ajustar(s, { sospecha: 4 });
  return ir(s, 'casa-habitacion');
}

/* =====================================================================
   4. SU CARTERA
   ===================================================================== */

const seCambia = (e: Estado): boolean => {
  const tr = tramoActual(e);
  return !!tr && (tr.act === 'vestirse' || tr.act === 'banarse') && zonaDe(e, tr.lugar) === 'casa';
};

/** Está en la mesa y tú en la casa: la puedes revisar. */
export const puedeCartera = (e: Estado): boolean => e.cartera.donde === 'mesa' && enCasa(e) && libre(e) && seCambia(e);

export function abrirCartera(e: Estado): Estado {
  if (!puedeCartera(e)) return e;
  const c = e.cartera;
  const saca = Math.min(c.efectivo, 500);
  return ponerSituacion(e, {
    tipo: 'cartera',
    titulo: TITULO_SALIDA.cartera,
    texto: `${CARTERA.texto} Trae ${pesos(c.efectivo)}.`,
    opciones: [
      op('sacar', CARTERA_OPCIONES.sacar, e, {}, saca <= 0),
      op('reponer', CARTERA_OPCIONES.reponer, e, {}, c.falta <= 0 || e.efectivo < c.falta),
      op('cajon', CARTERA_OPCIONES.cajon, e),
      op('abrigo', CARTERA_OPCIONES.abrigo, e),
      op('coche', CARTERA_OPCIONES.coche, e),
      op('nota', CARTERA_OPCIONES.nota, e, {}, c.nota),
      op('tomar', CARTERA_OPCIONES.tomar, e),
    ],
    datos: {},
  });
}

function elegirCartera(e: Estado, opcion: string): Estado {
  const c = e.cartera;
  switch (opcion) {
    case 'sacar': {
      const m = Math.min(c.efectivo, 500);
      return nota({ ...e, efectivo: e.efectivo + m, cartera: { ...c, efectivo: c.efectivo - m, falta: c.falta + m, alterada: true } }, 'sacar', { m: pesos(m) });
    }
    case 'reponer':
      return nota({ ...e, efectivo: e.efectivo - c.falta, cartera: { ...c, efectivo: c.efectivo + c.falta, falta: 0, alterada: true } }, 'reponer', { m: pesos(c.falta) });
    case 'cajon':
    case 'abrigo':
    case 'coche':
      return nota({ ...e, cartera: { ...c, donde: opcion } }, 'esconder', { d: DONDE_CARTERA[opcion] });
    case 'nota':
      return nota({ ...e, cartera: { ...c, nota: true } }, 'notaCartera');
    default:
      return nota({ ...e, cartera: { ...c, donde: 'mano' } }, 'tomar');
  }
}

/** Cuánto lo retrasa buscarla, según dónde quedó. */
const BUSCA: Record<'cajon' | 'abrigo' | 'coche' | 'mano', number> = { cajon: 10, abrigo: 35, coche: 60, mano: 40 };

function pasoCartera(e: Estado, rng: Rng): Estado {
  const c = e.cartera;
  if (elFuera(e) || e.encierro) return e;
  // La deja en la mesa mientras se baña o se viste.
  if (c.donde === 'el' && seCambia(e)) return { ...e, cartera: { ...c, donde: 'mesa' } };
  // Terminó de cambiarse: la recoge… si sigue ahí.
  if (!seCambia(e) && c.donde !== 'el') {
    if (c.donde === 'mesa') return { ...e, cartera: { ...c, donde: 'el' } };
    // No está: busca por toda la casa y la hora se le va.
    const donde = c.donde;
    let s = anotar(e, con(CARTERA.busca, e));
    s = retrasar(s, BUSCA[donde]);
    s = ajustar(s, { rabia: donde === 'cajon' ? 2 : 4, sospecha: donde === 'mano' ? 8 : 3 });
    s = { ...s, cartera: { ...c, donde: 'el' } };
    const lugarTxt = donde === 'mano' ? DONDE_CARTERA.mano : DONDE_CARTERA[donde];
    s = encolar(s, 'ambiente', ahora(s) + BUSCA[donde], null, { texto: con(CARTERA.encuentra, s, { d: lugarTxt }) });
    return encolar(s, 'ambiente', ahora(s) + BUSCA[donde] + 120, null, { texto: con(CARTERA.quien, s) });
  }
  // En la noche cuenta su dinero (y encuentra la nota).
  if (e.reloj === 1320 && c.donde === 'el') {
    let s = e;
    if (c.nota) s = anotar(ajustar({ ...s, cartera: { ...s.cartera, nota: false } }, { tierno: 10, confianza: 5 }), con(CARTERA.nota, s));
    if (c.falta > 0) s = anotar(ajustar({ ...s, cartera: { ...s.cartera, falta: 0, alterada: false } }, { sospecha: 6, intriga: 3 }), con(CARTERA.pregunta, s));
    else if (c.alterada) {
      s = { ...s, cartera: { ...s.cartera, alterada: false } };
      if (rng() < 0.3) s = anotar(ajustar(s, { intriga: 2 }), con(CARTERA.orden, s));
    }
    return s;
  }
  return e;
}

/* =====================================================================
   5. EL ASCENSOR DEL HOTEL
   ===================================================================== */

/** Vas con alguien en el hotel: pueden subir juntos. */
export const puedeAscensor = (e: Estado): boolean => !!e.pendiente && e.lugar === 'hotel-bar' && !e.situacion;

export function subirAscensor(e: Estado): Estado {
  if (!puedeAscensor(e) || !e.pendiente) return e;
  return pisoAscensor(e, { con: e.pendiente, piso: 1, destino: 4, nivel: 0, tapada: false, parado: false });
}

interface Viaje {
  con: string;
  piso: number;
  destino: number;
  nivel: number;
  tapada: boolean;
  parado: boolean;
}

function pisoAscensor(e: Estado, v: Viaje): Estado {
  const p = nombreDe(e, v.con);
  const linea = v.nivel > 0 ? ASCENSOR_LINEAS[Math.min(ASCENSOR_LINEAS.length, v.nivel) - 1] : '';
  const texto = [con(SALIDA_NOTAS.piso, e, { k: v.piso }), v.nivel === 0 ? ASCENSOR.entra : '', linea, v.tapada ? ASCENSOR.tapada : ASCENSOR.camara].filter(Boolean).join(' ');
  return ponerSituacion(e, {
    tipo: 'ascensor',
    titulo: `${TITULO_SALIDA.ascensor} · ${p}`,
    texto,
    opciones: [
      op('acercarte', ASCENSOR_OPCIONES.acercarte, e, {}, v.nivel >= ASCENSOR_LINEAS.length),
      op('parada', ASCENSOR_OPCIONES.parada, e, {}, v.parado),
      op('tapar', ASCENSOR_OPCIONES.tapar, e, {}, v.tapada),
      op('cabeza', ASCENSOR_OPCIONES.cabeza, e),
      op('escalera', ASCENSOR_OPCIONES.escalera, e),
      op('ultimo', ASCENSOR_OPCIONES.ultimo, e, {}, v.destino > 4),
    ],
    datos: { con: v.con, piso: v.piso, destino: v.destino, nivel: v.nivel, tapada: v.tapada, parado: v.parado },
    urgente: true,
  });
}

function elegirAscensor(e: Estado, opcion: string, d: Record<string, string | number | boolean>, rng: Rng): Estado {
  let v: Viaje = { con: String(d.con), piso: Number(d.piso), destino: Number(d.destino), nivel: Number(d.nivel), tapada: !!d.tapada, parado: !!d.parado };
  let s = e;
  const t = ahora(s);
  const p = nombreDe(s, v.con);
  switch (opcion) {
    case 'acercarte':
      s = nota(ajustar(s, { sat: 2 + v.nivel }), 'ascensorAcercarte');
      v = { ...v, nivel: v.nivel + 1 };
      break;
    case 'parada':
      s = nota(ajustar(s, { intriga: 1 }), 'ascensorParada');
      v = { ...v, parado: true };
      break;
    case 'tapar':
      v = { ...v, tapada: true };
      // El hueco sin imagen es más sospechoso que lo que hubiera grabado.
      s = registrar(anotar(s, ASCENSOR.tapada), { tipo: 'rastro', lugar: 'hotel-bar', hora: t, texto: 'La cámara del ascensor quedó tapada unos minutos', persona: v.con, peso: 5 });
      break;
    case 'cabeza':
      return ir(nota(s, 'ascensorCabeza'), 'hotel-cuarto');
    case 'escalera':
      return ir(nota(s, 'ascensorEscalera'), 'hotel-cuarto');
    default:
      s = nota(s, 'ascensorUltimo');
      v = { ...v, destino: 9, parado: true };
  }
  // Sube un piso. Si alguien llama, se abren las puertas.
  v = { ...v, piso: v.piso + 1 };
  if (!v.parado && v.piso < v.destino && rng() < 0.15) {
    s = anotar(s, `${ASCENSOR.llaman} ${ASCENSOR.abren}`);
    if (v.nivel >= 2) {
      s = anotar(s, ASCENSOR.recomponte);
      s = verActo(s, { quien: null, nombre: 'Un huésped del hotel', acto: 'en el ascensor', con: v.con, lugar: 'hotel-bar' }, rng);
      s = anotar(s, con(ASCENSOR.vistos.replace('{t}', 'Un huésped'), s));
      return ir(s, 'hotel-cuarto');
    }
    // Todavía no había nada que ver: entra alguien, baja en el siguiente y siguen.
    s = anotar(s, ASCENSOR.nadie);
  }
  if (v.piso >= v.destino) {
    s = anotar(s, ASCENSOR.llega);
    // Lo que grabó la cámara (si no estaba tapada).
    if (!v.tapada && v.nivel >= 2) s = registrar(s, { tipo: 'rastro', lugar: 'hotel-bar', hora: t, texto: `La cámara del ascensor te grabó con ${p}`, persona: v.con, peso: 3 + v.nivel });
    // Hasta el fondo: cuenta como estar con él.
    if (v.nivel >= ASCENSOR_LINEAS.length) s = { ...s, veces: { ...s.veces, [v.con]: (s.veces[v.con] ?? 0) + 1 } };
    return ir(s, 'hotel-cuarto');
  }
  return pisoAscensor(s, v);
}

/* =====================================================================
   EL MOTOR: el paso de cada minuto, al llegar a un lugar y al elegir
   ===================================================================== */

export function pasoSalidas(e: Estado, rng: Rng = Math.random): Estado {
  let s = pasoNoche(e, rng);
  s = pasoCasa(s);
  s = pasoGym(s);
  s = pasoCartera(s, rng);
  return s;
}

/** Cambiaste de lugar: la casa del otro (llegar y salir) y el regreso al gym. */
export function llegasA(e: Estado, antes: string): Estado {
  let s = e;
  const ahoraDe = dueñoDe(s, s.lugar);
  const antesDe = dueñoDe(s, antes);
  if (s.visita && antesDe === s.visita.de && ahoraDe !== s.visita.de) s = salesDeCasa(s);
  if (ahoraDe && (!s.visita || s.visita.de !== ahoraDe)) s = llegasACasa(s, ahoraDe);
  if (enGym(s) && s.fachada?.fase === 'fuera') s = regresasAlGym(s);
  return s;
}

export const ES_SALIDA: readonly TipoSituacion[] = ['noche-despedida', 'noche-sola', 'noche-regreso', 'casa-llegada', 'casa-cuarto', 'casa-salida', 'gym-entrada', 'gym-llamada', 'gym-regreso', 'gym-recogida', 'cartera', 'ascensor'];

export function elegirSalida(e: Estado, tipo: TipoSituacion, opcion: string, d: Record<string, string | number | boolean>, rng: Rng = Math.random): Estado {
  if (tipo.startsWith('noche-')) return elegirNoche(e, tipo, opcion);
  if (tipo.startsWith('casa-')) return elegirCasa(e, tipo, opcion, rng);
  if (tipo.startsWith('gym-')) return elegirGym(e, tipo, opcion, rng);
  if (tipo === 'cartera') return elegirCartera(e, opcion);
  if (tipo === 'ascensor') return elegirAscensor(e, opcion, d, rng);
  return e;
}
