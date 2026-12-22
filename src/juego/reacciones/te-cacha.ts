import { YA_VIENE } from '../datos/textos-te-cacha';
import type { AccionYaViene } from '../datos/textos-te-cacha';
import type { Estado } from './reacciones-del-mundo';
import { lugarPorId, personas, tramoEl } from './reacciones-del-mundo';
import { echarSeguro, puedeSeguro, rastrosActivos, situacionEntro } from './puerta';
import { registrar } from './tablero';
import { ahora, ajustar, anotar, azar, clamp } from './sistemas-estado';
import type { ErrorVestir, Rng } from './sistemas-estado';
import type { Plan } from './reacciones-momento-a-solas';

/**
 * ¡YA VIENE!
 * ==========
 * Cuando su rutina lo trae a tu cuarto en los próximos minutos y hay algo que esconder (el otro,
 * tu cuerpo desnudo, la cama, la ropa, el olor), el reloj del juego se detiene y tienes unos
 * segundos reales. Cada cosa que haces tarda; lo que no alcances, él lo ve al entrar.
 *
 * Los segundos los cuenta la pantalla: aquí solo están las reglas (qué se puede hacer, qué pasa
 * al hacerlo y qué ve él cuando entra).
 */

export interface AccionVisible {
  id: AccionYaViene;
  corto: string;
  texto: string;
  detalle: string;
  seg: number;
}

/** Minutos que mira hacia adelante: si en ese rato llega a tu cuarto, suena la alarma. */
const ANTES = 3;
/** Después de una, no vuelve a sonar en este rato. */
const PAUSA_MIN = 20;

const nombreDe = (e: Estado, id: string | null): string => (id ? (personas(e.ciclo).find((p) => p.id === id)?.nombre ?? '') : '');

/** El seguro está echado en este cuarto. */
export const conSeguro = (e: Estado): boolean => e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;

/** ¿Su rutina lo trae a tu cuarto en los próximos minutos (y ahorita no está)? */
function vieneYa(e: Estado): boolean {
  if (tramoEl(e).lugar === e.lugar) return false;
  for (let k = 1; k <= ANTES; k++) {
    const total = e.reloj + k;
    const futuro: Estado = { ...e, reloj: total % 1440, dia: e.dia + Math.floor(total / 1440) };
    if (tramoEl(futuro).lugar === e.lugar) return true;
  }
  return false;
}

/** Lo que puedes hacer antes de que entre (solo lo que hace falta). */
export function accionesYaViene(e: Estado): AccionVisible[] {
  const A = YA_VIENE.acciones;
  const r = e.rastros;
  const ids: AccionYaViene[] = [];
  if (e.pendiente && e.escondido !== e.pendiente) ids.push('esconder');
  if (e.cuerpo.desnuda) ids.push('vestirte');
  if (r.sabanas && e.lugar === 'casa-habitacion') ids.push('cama');
  if (r.ropa) ids.push('ropa');
  if (r.despeinada) ids.push('pelo');
  if (r.olor > 20) ids.push('ventana');
  if (e.cuerpo.manchas > 0) ids.push('limpiar');
  if (ids.length && puedeSeguro(e) && !conSeguro(e)) ids.push('seguro');
  const p = nombreDe(e, e.pendiente);
  return ids.map((id) => ({ id, corto: A[id].corto, texto: A[id].texto.replaceAll('{p}', p), detalle: A[id].detalle, seg: A[id].seg }));
}

/** Paso del minuto: si él viene y hay algo que esconder, empieza la cuenta. */
export function revisarLlegada(e: Estado): Estado {
  if (e.alerta || e.enActo || e.escena || e.situacion || e.aviso || e.encierro || e.final) return e;
  // En la calle no hay cuarto al que llegue: ahí te lo encuentras de frente.
  if (e.lugar === 'fuera-calle') return e;
  const t = ahora(e);
  if (t - e.ultimaAlerta < PAUSA_MIN) return e;
  if (conSeguro(e)) return e;
  if (!accionesYaViene(e).some((a) => a.id !== 'seguro') || !vieneYa(e)) return e;
  const segundos = Math.max(6, 11 - Math.floor(e.sospecha / 25));
  return { ...e, alerta: { id: t, lugar: e.lugar, segundos } };
}

/** Haces una de las cosas (la pantalla ya esperó sus segundos). */
export function hacerYaViene(e: Estado, id: AccionYaViene, rng: Rng = Math.random): Estado {
  if (!e.alerta) return e;
  const p = nombreDe(e, e.pendiente);
  const hecho = (s: Estado, k: AccionYaViene): Estado => anotar(s, YA_VIENE.hecho[k].replaceAll('{p}', p));
  switch (id) {
    case 'esconder':
      return e.pendiente ? hecho({ ...e, escondido: e.pendiente }, 'esconder') : e;
    case 'vestirte': {
      const err = azar<ErrorVestir>(['botones', 'costura', 'falta'], rng);
      return hecho({ ...e, cuerpo: { ...e.cuerpo, desnuda: false, errores: rng() < 0.6 ? [...e.cuerpo.errores, err] : e.cuerpo.errores } }, 'vestirte');
    }
    case 'cama':
      return hecho({ ...e, rastros: { ...e.rastros, sabanas: false } }, 'cama');
    case 'ropa':
      return hecho({ ...e, rastros: { ...e.rastros, ropa: false } }, 'ropa');
    case 'pelo':
      return hecho({ ...e, rastros: { ...e.rastros, despeinada: false } }, 'pelo');
    case 'ventana':
      return hecho({ ...e, rastros: { ...e.rastros, olor: clamp(e.rastros.olor - 25) } }, 'ventana');
    case 'limpiar':
      return hecho({ ...e, cuerpo: { ...e.cuerpo, manchas: 0 } }, 'limpiar');
    case 'seguro':
      // La cuenta sigue: aún puedes esconder cosas o seguir con el otro. Al llegar, toca.
      return hecho(echarSeguro(e), 'seguro');
    default:
      return e;
  }
}

/** Se acabó el tiempo: entra y ve lo que quedó. */
export function entraEl(e: Estado): Estado {
  if (!e.alerta) return e;
  const t = ahora(e);
  const n = e.nombre;
  const l = lugarPorId(e.ciclo, e.lugar).nombre.toLowerCase();
  // Con el seguro no entra: toca (el juego de la puerta sigue cuando llegue).
  if (conSeguro(e)) return anotar({ ...e, alerta: null, ultimaAlerta: t }, YA_VIENE.entra.cerrado.replaceAll('{n}', n));
  let s: Estado = { ...e, alerta: null, ultimaAlerta: t, senal: { ...e.senal, entra: e.senal.entra + 1, entraCon: 'el' } };

  // El otro a la vista: los cachó.
  if (s.pendiente && s.escondido !== s.pendiente) {
    const p = nombreDe(s, s.pendiente);
    s = ajustar(s, { rabia: 30, sospecha: 35, quiebre: 10, confianza: -25 });
    s = registrar(s, { tipo: 'cruce', lugar: s.lugar, hora: t, texto: YA_VIENE.evidencia.replaceAll('{p}', p).replaceAll('{l}', l), persona: s.pendiente ?? undefined, peso: 10 });
    return anotar(s, YA_VIENE.entra.conOtro.replaceAll('{n}', n).replaceAll('{p}', p));
  }

  const lineas: string[] = [];
  if (s.cuerpo.desnuda) {
    s = ajustar(s, { sospecha: 8, quiebre: 3 });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: 'Te encontró sin ropa a media tarde' });
    lineas.push(YA_VIENE.entra.desnuda.replaceAll('{n}', n));
  }
  const r = rastrosActivos(s);
  if (r.length) {
    s = ajustar(s, { sospecha: 5 * r.length });
    s = registrar(s, { tipo: 'rastro', lugar: s.lugar, hora: t, texto: `Al entrar: ${r.join(', ')}` });
    lineas.push(YA_VIENE.entra.rastros.replaceAll('{n}', n).replaceAll('{r}', r.join(', ')));
  }
  if (!lineas.length) {
    s = ajustar(s, { confianza: 2 });
    lineas.push(YA_VIENE.entra.limpio.replaceAll('{n}', n));
  }
  // El otro sigue en el clóset: ahora hay que sacarlo.
  if (s.escondido) lineas.push(YA_VIENE.entra.escondido.replaceAll('{p}', nombreDe(s, s.escondido)));
  s = anotar(s, lineas.join(' '));
  return s.escondido ? situacionEntro(s) : s;
}

/** Se puede seguir con el otro: está contigo en el cuarto. */
export const puedeSeguirCon = (e: Estado): boolean => !!e.alerta && !!e.pendiente;

/** Dejas de correr y sigues con el otro (si estaba en el clóset, sale). La pantalla abre el momento. */
export function seguirCon(e: Estado): Estado {
  if (!e.alerta) return e;
  return { ...e, alerta: null, ultimaAlerta: ahora(e), escondido: null };
}

/**
 * Cuándo entra: con el seguro toca y no entra. Sin seguro entra cuando llegue; si ya se acabó
 * el tiempo (`ya`), abre la puerta en cuanto empiezan.
 */
export function planSeguir(e: Estado, ya = false, rng: Rng = Math.random): Plan {
  if (conSeguro(e)) return { entra: false, en: 0, cerca: true };
  return { entra: true, en: ya ? 0 : 10 + Math.floor(rng() * 16), cerca: true, ya };
}
