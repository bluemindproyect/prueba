import { DESPRECIOS_OTRO, GALERIA, MENSAJES_EL, PREDEFINIDOS, RESPUESTAS } from '../datos/textos-telefono-contactos-caso';
import { MENSAJES_HUECO } from '../datos/textos-rutina-puerta-cuerpo';
import { EL_CALIENTE, EL_FRIO } from '../datos/textos-mensajes-hud';
import type { TonoEl } from '../datos/textos-mensajes-hud';
import type { Estado } from './reacciones-del-mundo';
import { elAqui, etapaDe, fmt, tramoActual, tramoEl } from './reacciones-del-mundo';
import { encolar } from './cola-de-eventos';
import { certeza, registrar } from './tablero';
import { acumular, ahora, ajustar, anotar, azar, clamp, contar, nuevoId } from './sistemas-estado';
import type { Animo, Foto, Mensaje, Rng, TipoFoto } from './sistemas-estado';

/**
 * El teléfono como centro: la batería manda sobre todo lo demás.
 * ≥ 40 normal · ≤ 20 burbuja gris y chat bloqueado · ≤ 10 cámara bloqueada · 0 apagado y los
 * mensajes de él se quedan en fila (al cargar llegan juntos y cada uno cuenta como silencio).
 * Sin teléfono (sin batería, o lo dejaste cargando en otro lado) no hay burbuja, ni fotos, ni
 * calendario, ni contactos; la puerta y el medallón siguen.
 * Cada foto gasta 6, cada mensaje 1 y cada minuto con la pantalla abierta 0.5.
 */

export const GASTO = { foto: 6, mensaje: 1, pantalla: 0.5, reposo: 0.04, carga: 1.5 } as const;

/** Lo traes contigo (no se quedó cargando en otro lado). */
export const conTelefono = (e: Estado): boolean => e.cargandoEn === null || e.cargandoEn === e.lugar;
export const encendido = (e: Estado): boolean => conTelefono(e) && e.bateria > 0;
export const chatAbierto = (e: Estado): boolean => encendido(e) && e.bateria > 20;
export const camaraLista = (e: Estado): boolean => encendido(e) && e.bateria > 10;

/** El color de su burbuja. */
export function animoDe(e: Estado): Animo {
  if (e.burbujaFija && e.burbujaFija.hasta > ahora(e)) return e.burbujaFija.color;
  const c = certeza(e);
  if (e.rabia >= 50 || c >= 75) return 'rojo';
  if (c >= 50 || e.sospecha >= 55) return 'naranja';
  if (c >= 25 || e.sospecha >= 25) return 'ambar';
  const et = etapaDe(e);
  if (et >= 4) return 'gris';
  if (et === 3) return 'naranja';
  if (et === 2) return 'ambar';
  return e.tierno >= 30 ? 'verde' : 'azul';
}

/** Minutos que le quedan a su tramo (los que él dice, no los que de verdad le quedan). */
export function margenEl(e: Estado): { min: number; total: number } {
  const t = tramoActual(e);
  if (!t) return { min: 0, total: 1 };
  return { min: Math.max(0, t.finVisible - ahora(e)), total: Math.max(1, t.finVisible - t.de) };
}

/** Mensajes de él sin contestar desde tu último mensaje. */
export function sinContestar(e: Estado): number {
  let k = 0;
  for (let i = e.chat.length - 1; i >= 0; i--) {
    if (e.chat[i].de === 'yo') break;
    k++;
  }
  return k;
}

const meter = (e: Estado, m: Omit<Mensaje, 'id'>): Estado => {
  const [s, id] = nuevoId(e, 'm');
  return { ...s, chat: [...s.chat, { ...m, id }].slice(-60) };
};

/** Él te escribe: si no tienes teléfono, se queda en fila. */
export function recibirDeEl(e: Estado, texto: string): Estado {
  const [s, id] = nuevoId(e, 'm');
  const m: Mensaje = { id, de: 'el', texto: fmt(texto, e), en: ahora(e), leido: false };
  if (!encendido(s)) return { ...s, encolados: [...s.encolados, m].slice(-20) };
  return { ...s, chat: [...s.chat, m].slice(-60) };
}

/** ¿Estás usando su hueco? (andas con alguien o en el acto mientras él está ocupado en otro lado). */
export const enSuHueco = (e: Estado): boolean => (!!e.pendiente || e.enActo) && !elAqui(e);

/** Paso 5 del tick: batería, carga, fila de mensajes, lo que te escribe, si revisa tu teléfono. */
export function pasoTelefono(e: Estado, rng: Rng = Math.random): Estado {
  let s = e;
  const t = ahora(e);
  const antes = e.bateria;
  let bat = e.bateria;
  if (e.cargandoEn) bat += GASTO.carga;
  else bat -= GASTO.reposo + (e.telefonoAbierto ? GASTO.pantalla : 0);
  bat = clamp(bat);
  s = { ...s, bateria: bat };
  // Al cargar, lo que estaba en fila llega todo junto y cuenta como silencio.
  if (antes <= 0 && bat > 0 && conTelefono(s) && s.encolados.length) {
    const k = s.encolados.length;
    s = { ...s, chat: [...s.chat, ...s.encolados].slice(-60), encolados: [] };
    s = acumular(s, { sospecha: k });
    s = anotar(s, RESPUESTAS.encolados.replaceAll('{k}', String(k)).replaceAll('{n}', e.nombre));
  }
  // Él escribe. Durante su hueco, más seguido y cada mensaje aprieta.
  const lejos = !elAqui(s);
  const et = etapaDe(s);
  const hueco = enSuHueco(s);
  // Pegado al teléfono contigo (lo llamaste o le escribiste), deja de ver la hora.
  const ocupado = tramoActual(s)?.act === 'telefono';
  const p = (s.noche && s.noche.fase === 'sola') || ocupado ? 0 : hueco ? 0.02 : lejos ? 0.003 * (1 + et) : 0;
  if (p && rng() < p) {
    const texto = hueco ? azar(MENSAJES_HUECO, rng) : azar(MENSAJES_EL[animoDe(s)], rng);
    s = encolar(s, 'mensaje', t, null, { texto, de: 'el', aprieta: hueco });
  }
  // Te ve y trae mensajes tuyos sin contestar: te los reclama.
  if (!lejos && sinContestar(s) >= 2 && rng() < 0.05) {
    const k = sinContestar(s);
    s = meter(s, { de: 'el', texto: azar(RESPUESTAS.reclamo, rng).replaceAll('{k}', String(k)), en: t, leido: true });
    s = meter(s, { de: 'yo', texto: '…', en: t, leido: true });
    s = acumular(s, { sospecha: k, intriga: 2 });
  }
  // Revisa tu teléfono: si estás con él y ya sospecha, o si lo dejaste cargando donde él está.
  const dejadoAhi = s.cargandoEn && s.cargandoEn !== s.lugar && tramoEl(s).lugar === s.cargandoEn;
  if ((dejadoAhi && rng() < 0.03) || (!lejos && s.sospecha > 30 && rng() < s.sospecha / 9000)) s = revisaTelefono(s, rng);
  return s;
}

/** Un mensaje suyo que salió de la cola. */
export function resolverMensaje(e: Estado, texto: string, aprieta: boolean): Estado {
  let s = recibirDeEl(e, texto);
  // En su hueco, cada mensaje aprieta: su tramo se acorta dos minutos.
  if (aprieta) {
    const tr = tramoActual(s);
    if (tr && !tr.desvio) s = { ...s, rutinaMods: { ...s.rutinaMods, alargues: { ...s.rutinaMods.alargues, [tr.clave]: (s.rutinaMods.alargues[tr.clave] ?? 0) - 2 } } };
  }
  return s;
}

/* ---------- lo que mandas tú ---------- */

export function mandarMensaje(e: Estado, id: string): Estado {
  if (!chatAbierto(e)) return anotar(e, RESPUESTAS.bateria);
  const m = PREDEFINIDOS.find((x) => x.id === id) ?? PREDEFINIDOS[0];
  let s = meter(e, { de: 'yo', texto: m.texto, en: ahora(e), leido: true });
  s = { ...s, bateria: clamp(s.bateria - 1), chat: s.chat.map((x) => ({ ...x, leido: true })) };
  if (m.tono === 'carino') s = ajustar(s, { confianza: 2, tierno: 3, sospecha: -1 });
  if (m.tono === 'mentira') s = contar(ajustar(s, { sospecha: 1, intriga: 1 }), 'mentiras');
  if (m.tono === 'carino' && Math.random() < 0.5) s = encolar(s, 'mensaje', ahora(s) + 1, null, { texto: azar(RESPUESTAS.amor), de: 'el' });
  return s;
}

/**
 * Le mandas un texto con un tono (desde las categorías del chat).
 * Cariño lo calma; una excusa es una mentira más; calentarlo lo hace volver antes; cortarlo lo inquieta.
 */
export function mandarTexto(e: Estado, texto: string, tono: TonoEl, rng: Rng = Math.random): Estado {
  if (!chatAbierto(e)) return anotar(e, RESPUESTAS.bateria);
  let s = meter(e, { de: 'yo', texto, en: ahora(e), leido: true });
  s = { ...s, bateria: clamp(s.bateria - 1), chat: s.chat.map((x) => ({ ...x, leido: true })) };
  const t = ahora(s);
  switch (tono) {
    case 'carino':
      s = ajustar(s, { confianza: 2, tierno: 3, sospecha: -1 });
      if (rng() < 0.5) s = encolar(s, 'mensaje', t + 1, null, { texto: azar(RESPUESTAS.amor, rng), de: 'el' });
      break;
    case 'mentira':
      s = contar(ajustar(s, { sospecha: 1, intriga: 1 }), 'mentiras');
      break;
    case 'caliente': {
      s = ajustar(s, { confianza: 1, tierno: 2 });
      // Se le antoja y regresa antes.
      const tr = tramoActual(s);
      if (tr && !tr.desvio && !elAqui(s)) s = { ...s, rutinaMods: { ...s.rutinaMods, alargues: { ...s.rutinaMods.alargues, [tr.clave]: (s.rutinaMods.alargues[tr.clave] ?? 0) - 10 } } };
      s = encolar(s, 'mensaje', t + 1, null, { texto: azar(EL_CALIENTE, rng), de: 'el' });
      break;
    }
    case 'frio':
      s = ajustar(s, { sospecha: 2, intriga: 2 });
      if (rng() < 0.6) s = encolar(s, 'mensaje', t + 2, null, { texto: azar(EL_FRIO, rng), de: 'el' });
      break;
  }
  return s;
}

/** No mandar nada: él escribe solo y el silencio también habla. */
export function noMandar(e: Estado): Estado {
  const s = ajustar({ ...e, chat: e.chat.map((x) => ({ ...x, leido: true })) }, { sospecha: 1, intriga: 2 });
  return anotar(s, RESPUESTAS.silencio);
}

/** Una foto nueva en tu galería (arriba de todo). */
export function guardarFoto(e: Estado, tipo: TipoFoto, con: string | null = null): [Estado, Foto] {
  const [s, id] = nuevoId(e, 'foto');
  const f: Foto = { id, tipo, en: ahora(e), lugar: e.lugar, con, desnuda: e.cuerpo.desnuda || e.enActo, mancha: e.cuerpo.manchas > 0 && (tipo === 'frontal' || tipo === 'conOtro'), donde: 'galeria' };
  return [{ ...s, galeria: [f, ...s.galeria].slice(0, 40), bateria: clamp(s.bateria - GASTO.foto) }, f];
}

/**
 * Le mandas una foto. Con el otro al fondo (o con una mancha a la vista) se rompe todo.
 * Frontal y limpia: contesta con amor, propone salir o dice que se viene.
 * La sábana o el techo: ambiguo.
 */
export function mandarFoto(e: Estado, tipo: 'frontal' | 'conOtro' | 'sabana' | 'techo', con: string | null, rng: Rng = Math.random): Estado {
  if (!camaraLista(e)) return anotar(e, RESPUESTAS.bateria);
  const [s0, f] = guardarFoto(e, tipo, tipo === 'conOtro' ? con : null);
  let s = meter(s0, { de: 'yo', texto: '📷', foto: f.id, en: ahora(e), leido: true });
  s = { ...s, chat: s.chat.map((x) => ({ ...x, leido: true })) };
  const t = ahora(s);
  if (tipo === 'conOtro' || f.mancha) {
    s = { ...s, burbujaFija: { color: 'rojo', hasta: t + 180 }, senal: { ...s.senal, golpe: s.senal.golpe + 1 } };
    s = ajustar(s, { sospecha: 22, quiebre: 8, confianza: -25, rabia: 35 });
    s = registrar(s, { tipo: 'foto', lugar: f.lugar, hora: t, texto: 'Una foto tuya con alguien al fondo', persona: f.con ?? undefined });
    for (let i = 0; i < 3; i++) s = encolar(s, 'mensaje', t + 1 + i, null, { texto: azar(RESPUESTAS.dano, rng), de: 'el' });
    return s;
  }
  if (tipo === 'frontal') {
    const r = rng();
    if (r < 0.6) {
      s = ajustar(s, { confianza: 4, tierno: 6 });
      s = encolar(s, 'mensaje', t + 1, null, { texto: azar(RESPUESTAS.amor, rng), de: 'el', amor: true });
    } else if (r < 0.8) {
      s = encolar(s, 'mensaje', t + 1, null, { texto: azar(RESPUESTAS.salir, rng), de: 'el' });
    } else {
      // Dice que se viene: va para donde estás.
      s = encolar(s, 'mensaje', t + 1, null, { texto: azar(RESPUESTAS.viene, rng), de: 'el', viene: true });
    }
    // Puede pedir más, y eso aprieta su temporizador.
    if (rng() < 0.3) {
      s = encolar(s, 'mensaje', t + 2, null, { texto: azar(RESPUESTAS.pideMas, rng), de: 'el', aprieta: true });
    }
    return s;
  }
  // La sábana o el techo: o cree que estás en casa, o pregunta.
  if (rng() < 0.5) s = ajustar(s, { confianza: 3 });
  else s = ajustar(s, { intriga: 5 });
  return encolar(s, 'mensaje', t + 1, null, { texto: azar(RESPUESTAS.ambigua, rng), de: 'el' });
}

/** Él contesta con amor mientras estás en el acto: sube tu excitación, el otro se burla y sudas más. */
export function amorEnElActo(e: Estado, rng: Rng = Math.random): Estado {
  if (!e.enActo) return e;
  const s = { ...e, senal: { ...e.senal, impulso: e.senal.impulso + 1, sudor: e.senal.sudor + 1 } };
  return anotar(ajustar(s, { sat: 3 }), azar(DESPRECIOS_OTRO, rng));
}

/* ---------- la galería ---------- */

const moverFoto = (e: Estado, id: string, f: (x: Foto) => Foto): Estado => ({ ...e, galeria: e.galeria.map((x) => (x.id === id ? f(x) : x)) });

export const borrarFoto = (e: Estado, id: string): Estado => anotar(moverFoto(e, id, (x) => ({ ...x, donde: 'papelera', borrada: ahora(e) })), GALERIA.borrar);
export const ocultarFoto = (e: Estado, id: string): Estado => anotar(moverFoto(e, id, (x) => ({ ...x, donde: 'oculto' })), GALERIA.ocultar);
export const restaurarFoto = (e: Estado, id: string): Estado => anotar(moverFoto(e, id, (x) => ({ ...x, donde: 'galeria' })), GALERIA.restaurar);
export const ponerFondo = (e: Estado): Estado => anotar({ ...e, fondo: `fondo${ahora(e)}` }, GALERIA.fondo);
export function rafaga(e: Estado): Estado {
  if (!camaraLista(e)) return anotar(e, RESPUESTAS.bateria);
  let s = e;
  for (let i = 0; i < 3; i++) s = guardarFoto(s, 'pared')[0];
  return anotar(s, GALERIA.rafaga);
}
export const vaciarPapelera = (e: Estado): Estado => anotar({ ...e, galeria: e.galeria.filter((x) => x.donde !== 'papelera') }, GALERIA.vaciar);

/** Qué tan delatora es una foto (0 = nada). */
function delata(f: Foto): number {
  if (f.vista) return 0;
  if (f.tipo === 'conOtro' || f.mancha) return 3;
  if (f.tipo === 'sabana' && f.lugar !== 'casa-habitacion') return 2;
  if (f.desnuda) return 2;
  if (!f.lugar.startsWith('casa-') && f.tipo !== 'pulsera' && f.tipo !== 'pared') return 1;
  return 0;
}

/** Él desliza tu galería sin pedir permiso (y a veces los ocultos y la papelera). */
export function revisaTelefono(e: Estado, rng: Rng = Math.random): Estado {
  const n = e.nombre;
  let s = anotar(e, GALERIA.revisa.replaceAll('{n}', n));
  // La papelera guarda lo borrado un mes.
  const t = ahora(e);
  s = { ...s, galeria: s.galeria.filter((x) => x.donde !== 'papelera' || t - (x.borrada ?? t) < 30 * 1440) };
  const visibles = s.galeria.filter((x) => x.donde === 'galeria');
  // De un vistazo ve 3 miniaturas (el fondo tapa la última); si ya sospecha, desliza más.
  const cuantas = s.sospecha > 40 ? 9 : 3;
  const vistas = visibles.slice(s.fondo && cuantas === 3 ? 1 : 0, cuantas);
  const extra: Foto[] = [];
  if (s.sospecha > 60 && rng() < 0.3) extra.push(...s.galeria.filter((x) => x.donde === 'oculto'));
  if (s.sospecha > 50 && rng() < 0.4) extra.push(...s.galeria.filter((x) => x.donde === 'papelera'));
  const malas = [...vistas, ...extra].filter((f) => delata(f) > 0);
  if (!malas.length) return anotar(s, GALERIA.nada.replaceAll('{n}', n));
  for (const f of malas) {
    const k = delata(f);
    s = registrar(s, { tipo: 'foto', lugar: f.lugar, hora: f.en, texto: `Foto: ${f.tipo === 'sabana' ? 'una sábana que no es la suya' : f.con ? 'tú con alguien' : 'tú, donde no dijiste'}`, persona: f.con ?? undefined });
    s = ajustar(s, { sospecha: 6 * k, quiebre: k >= 3 ? 6 : 1 });
    s = { ...s, galeria: s.galeria.map((x) => (x.id === f.id ? { ...x, vista: true } : x)) };
  }
  const peor = malas.find((f) => f.tipo === 'sabana') ? GALERIA.sabana : GALERIA.encuentra;
  return anotar(s, peor.replaceAll('{n}', n));
}

/* ---------- cargar ---------- */

/** Lo dejas cargando aquí (si te vas, se queda). */
export const cargar = (e: Estado): Estado => anotar({ ...e, cargandoEn: e.lugar }, 'Dejas el teléfono cargando aquí.');
export const desconectar = (e: Estado): Estado => (e.cargandoEn === e.lugar ? anotar({ ...e, cargandoEn: null }, 'Desconectas el teléfono y te lo llevas.') : e);
export const abrirTelefono = (e: Estado, abierto: boolean): Estado => (e.telefonoAbierto === abierto ? e : { ...e, telefonoAbierto: abierto });
