import { SEDUCE } from '../datos/datos-lugares-personas-y-tiempos';
import { FIN_CON_EL, LINEAS_RESIDUO } from '../datos/textos-lenceria';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { avanzar, chanceDeSi, elAqui, elCerca, etapaDe, fmt, lugarPorId, personas, tramoEl } from './reacciones-del-mundo';
import type { Estado } from './reacciones-del-mundo';
/**
 * El paseo: invitar a alguien para que te siga y el momento a solas, con la puerta cerrada.
 * Todo se da a entender. Lógica pura sobre el `Estado` del mundo, sin React.
 *
 * El momento no tiene tiempo límite: tú decides cuándo termina. Si él entra, tú decides si paran
 * o siguen; si siguen, él reacciona (se va, se queda, grita, se enoja o llora) y se siente mal,
 * pero la escena no se corta: sigue hasta que tú la terminas.
 */

export type Rng = () => number;

/** Lo que hace él cuando los encuentra y tú decides seguir. */
export type Reaccion = 'seVa' | 'seQueda' | 'grita' | 'seEnoja' | 'llora';

export const REACCIONES: Record<Reaccion, { nombre: string; caras: readonly string[]; frases: readonly string[]; quiebre: number; sabe: string }> = {
  seVa: { nombre: 'Se va', caras: ['vidrioso', 'devastado', 'ausente'], quiebre: 14, sabe: 'Te vio con otro y se fue sin decir nada',
    frases: ['{n} se da la vuelta sin decir nada.', 'Oyes sus pasos alejarse por el pasillo.', 'La puerta se cierra despacio detrás de él.'] },
  seQueda: { nombre: 'Se queda', caras: ['vacio', 'vidrioso', 'calmahueca'], quiebre: 18, sabe: 'Se quedó mirando cómo seguías con otro',
    frases: ['{n} no se mueve de la puerta.', 'Los mira. No parpadea.', '{n} se apoya en el marco, como si no pudiera sostenerse.'] },
  grita: { nombre: 'Te grita', caras: ['gritando', 'furioso', 'rojo'], quiebre: 10, sabe: 'Te encontró con otro y te gritó',
    frases: ['—¿¡Qué estás haciendo!? —grita {n}.', '—¡Mírame! ¡Te estoy hablando!', '{n} golpea el marco de la puerta.'] },
  seEnoja: { nombre: 'Se enoja', caras: ['ceño', 'mandibula', 'furioso'], quiebre: 12, sabe: 'Te encontró con otro y se llenó de rabia',
    frases: ['{n} aprieta los puños. Se le marcan las venas.', '—Eres increíble —dice entre dientes.', '{n} respira fuerte, rojo de rabia.'] },
  llora: { nombre: 'Llora', caras: ['vidrioso', 'llanto', 'sollozo'], quiebre: 16, sabe: 'Te vio con otro y se echó a llorar',
    frases: ['A {n} se le llenan los ojos de lágrimas.', '{n} se tapa la cara. Se le oye sollozar.', '—¿Por qué…? —alcanza a decir {n}, llorando.'] },
};

/** Qué hace él según cuánto está roto: al principio se derrumba o se va; con rabia, grita. */
export function elegirReaccion(etapa: number, rng: Rng = Math.random): Reaccion {
  const pesos: Record<Reaccion, number>[] = [
    { seVa: 3, seQueda: 1, grita: 1, seEnoja: 1, llora: 4 },
    { seVa: 3, seQueda: 1, grita: 2, seEnoja: 2, llora: 3 },
    { seVa: 2, seQueda: 2, grita: 3, seEnoja: 3, llora: 2 },
    { seVa: 1, seQueda: 1, grita: 4, seEnoja: 4, llora: 1 },
    { seVa: 3, seQueda: 3, grita: 1, seEnoja: 1, llora: 3 },
    { seVa: 2, seQueda: 5, grita: 0, seEnoja: 1, llora: 3 },
  ];
  const p = pesos[Math.max(0, Math.min(5, etapa))];
  const total = Object.values(p).reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (const [k, v] of Object.entries(p) as [Reaccion, number][]) { r -= v; if (r <= 0) return k; }
  return 'llora';
}

const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
const pick = <T,>(l: readonly T[], rng: Rng): T => l[Math.floor(rng() * l.length)];
const log = (e: Estado, t: string): string[] => [t, ...e.log].slice(0, 40);

/** Quién te está siguiendo ahora, si alguien aceptó tu invitación. */
export function seguidor(e: Estado): Persona | null {
  if (!e.pendiente) return null;
  return personas(e.ciclo).find((p) => p.id === e.pendiente) ?? null;
}

/** Qué tan probable es que diga que sí, de 0 a 5 corazones. */
export function corazones(e: Estado, p: Persona): number {
  return Math.round((chanceDeSi(e, p) / 100) * 5);
}

/** Lo invitas a ir contigo. Si dice que sí, te sigue a donde vayas. */
export function invitar(e: Estado, p: Persona, rng: Rng = Math.random): Estado {
  if (e.escena) return e;
  const dijoSi = rng() * 100 < chanceDeSi(e, p);
  if (!dijoSi) {
    const t = fmt(pick(SEDUCE.no[p.rasgo], rng), e, { p });
    const s = avanzar({ ...e, interes: { ...e.interes, [p.id]: clamp((e.interes[p.id] ?? 0) - 4, 0, 130) } }, 4);
    return { ...s, ultima: t, log: log(s, `${p.nombre} dijo que no. ${t}`) };
  }
  const t = `${fmt(pick(SEDUCE.si[p.rasgo], rng), e, { p })} Ahora te sigue.`;
  const s = avanzar(e, 2);
  return { ...s, pendiente: p.id, ultima: t, log: log(s, `${p.nombre} aceptó tu invitación y te sigue.`) };
}

/** Ya no te sigue. */
export function soltar(e: Estado): Estado {
  if (!e.pendiente) return e;
  const p = seguidor(e);
  const t = p ? `${p.nombre} se despide con la mirada y se va.` : 'Se va.';
  return { ...e, pendiente: null, ultima: t, log: log(e, t) };
}

/** Se puede cerrar la puerta: alguien te sigue, el lugar es privado y él no está aquí. */
export function puedeCerrar(e: Estado): boolean {
  return !!seguidor(e) && lugarPorId(e.ciclo, e.lugar).privado && !elAqui(e) && !e.escena;
}

/** ¿Su rutina lo trae a este mismo cuarto en los próximos `min` minutos? */
export function vieneEnMinutos(e: Estado, min: number): boolean {
  for (let k = 5; k <= min; k += 5) {
    const total = e.reloj + k;
    const futuro: Estado = { ...e, reloj: total % 1440, dia: e.dia + Math.floor(total / 1440) };
    if (tramoEl(futuro).lugar === e.lugar) return true;
  }
  return false;
}

/** Lo que va a pasar en el momento: si él va a entrar y a qué intensidad (0 a 100). */
export interface Plan {
  entra: boolean;
  en: number;
  /** él estaba en el mismo lugar (la misma casa, el mismo hotel…) */
  cerca: boolean;
  /** «Bajarle el pantalón»: ahí mismo, sin cerrar ninguna puerta */
  publico?: boolean;
  /** cuántos más lo vieron (para los chismes) */
  testigos?: number;
  /** ¡Ya viene! y se acabó el tiempo: abre la puerta en cuanto empiezan */
  ya?: boolean;
}

export function planear(e: Estado, rng: Rng = Math.random): Plan {
  const cerca = elCerca(e);
  const viene = vieneEnMinutos(e, 40);
  const prob = viene ? 0.85 : cerca ? 0.45 + e.sospecha / 250 : 0.03 + e.sospecha / 1000;
  return { entra: rng() < prob, en: 38 + Math.floor(rng() * 42), cerca };
}

/** Cómo terminó: sin que él entrara, parando a tiempo, o siguiendo frente a él. */
export type Final = 'completo' | 'parado' | 'visto';

/** Lo que dejó el minijuego de la mamada (es un subconjunto de `ResultadoM`). */
export interface MamadaResultado {
  chorros: number;
  segundos: number;
  orgasmos: number;
}

export interface Resultado {
  estado: Estado;
  ganado: number;
  /** de dónde salió la satisfacción, para mostrarlo con iconos */
  motivos: { icono: string; texto: string }[];
  final: Final;
  /** lo que pasa con él, en una línea */
  frase: string;
}

/** Termina el momento: lo que ganas tú y lo que le pasa a él. No modifica el estado anterior. */
export function terminarMomento(e: Estado, p: Persona, plan: Plan, final: Final, alcanzado: number, rng: Rng = Math.random, reaccion?: Reaccion, mamada?: MamadaResultado, segundos = 0): Resultado {
  const lugar = lugarPorId(e.ciclo, e.lugar);
  const motivos: { icono: string; texto: string }[] = [];
  let sat = 8;
  if (plan.cerca) {
    sat += 10;
    motivos.push({ icono: '👀', texto: 'Él estaba cerca' });
  }
  if (p.aprecio > 0.4) {
    sat += Math.round(p.aprecio * 14);
    motivos.push({ icono: '🤝', texto: `Es ${p.pista}` });
  }
  if (e.tierno > 20) {
    sat += 8;
    motivos.push({ icono: '🤍', texto: 'Él estaba tierno contigo' });
  }
  // Que él siga confiando solo cuenta si no se enteró de nada.
  if (final === 'completo' && e.sospecha < 20) {
    sat += 6;
    motivos.push({ icono: '😇', texto: 'No sospecha nada' });
  } else if (final === 'completo' && e.sospecha < 50) {
    sat += 3;
  }
  if ((e.veces[p.id] ?? 0) === 0) {
    sat += 5;
    motivos.push({ icono: '✨', texto: 'Primera vez' });
  }
  // Sin límite de tiempo: mientras más dure, más satisfacción.
  const min = segundos / 60;
  if (min >= 1) {
    sat += Math.min(14, Math.round(min * 2.5));
    motivos.push({ icono: '⏱', texto: `Duró ${Math.floor(min)} min` });
  }
  // El minijuego: más tiempo y más chorros dan más satisfacción.
  if (mamada) {
    const extra = Math.min(14, Math.round(mamada.segundos / 6 + mamada.chorros * 1.5 + Math.max(0, mamada.orgasmos - 1) * 3));
    sat += extra;
    motivos.push({ icono: '🙇', texto: `Lo llevaste hasta el final +${extra}` });
  }
  if (final === 'parado') sat *= Math.max(0.3, alcanzado / 100);
  if (final === 'visto') {
    sat += 15;
    motivos.push({ icono: '💔', texto: 'Frente a él' });
  }
  const ganado = Math.max(1, Math.round(sat));

  let s: Estado = {
    ...e,
    escena: null,
    pendiente: null,
    sat: e.sat + ganado,
    satCiclo: e.satCiclo + ganado,
    veces: { ...e.veces, [p.id]: (e.veces[p.id] ?? 0) + 1 },
    interes: { ...e.interes, [p.id]: clamp((e.interes[p.id] ?? 0) - 25, 0, 130) },
    rastros: {
      ...e.rastros,
      sabanas: e.rastros.sabanas || lugar.escena === 'cama' || lugar.escena === 'hotel',
      ropa: e.rastros.ropa || rng() < 0.4,
      olor: 70,
      // Si no se detuvieron a tiempo, el pelo queda revuelto hasta que se bañe.
      despeinada: e.rastros.despeinada || final !== 'parado' || alcanzado >= 70,
    },
    notaron: [],
  };

  const n = e.nombre;
  let frase: string;
  if (final === 'visto') {
    // Él se siente mal: cuánto depende de lo que hizo al verlos.
    const r = REACCIONES[reaccion ?? 'llora'];
    s.quiebre = clamp(s.quiebre + r.quiebre);
    s.sospecha = Math.max(s.sospecha, 90);
    s.tierno = 0;
    s.sabe = [...s.sabe, `${r.sabe} (${p.nombre})`].slice(-12);
    frase = {
      seVa: `${n} se fue. No contesta los mensajes.`,
      seQueda: `${n} se quedó hasta el final. Ahora no te mira.`,
      grita: `${n} te gritó todo lo que tenía guardado. Le tiembla la voz.`,
      seEnoja: `${n} está furioso. Rompió algo al salir.`,
      llora: `${n} no puede dejar de llorar.`,
    }[reaccion ?? 'llora'];
  } else if (final === 'parado') {
    s.sospecha = clamp(s.sospecha + 10 + alcanzado * 0.1);
    s.quiebre = clamp(s.quiebre + 2);
    s.tierno = clamp(s.tierno - 10);
    s.sabe = [...s.sabe, 'Te encontró con la puerta cerrada'].slice(-12);
    frase = `${n} mira el cuarto. Algo no le cuadra, pero no ve a nadie.`;
    if (rng() < 0.35) {
      s.sospecha = clamp(s.sospecha + 8);
      s.sabe = [...s.sabe, 'Creyó ver a alguien escondido'].slice(-12);
      frase = `${n} se queda mirando hacia donde está escondido. No dice nada.`;
    }
  } else {
    frase = plan.cerca ? `${n} estaba a unos metros y no se enteró.` : `${n} no se enteró de nada.`;
    if (rng() < 0.28) {
      s.sospecha = clamp(s.sospecha + 4);
      s.sabe = [...s.sabe, 'Llegaste distinta'].slice(-12);
      frase += ' Pero luego te nota algo distinto.';
    }
  }

  s = avanzar(s, final === 'parado' ? 12 : 38);
  const nota = `+${ganado} de satisfacción con ${p.nombre}. ${frase}`;
  s = { ...s, ultima: nota, log: log(s, nota) };
  return { estado: s, ganado, motivos, final, frase };
}

/* ---------- el acto con él ---------- */

/** Lo que pasó con el rastro del otro (lo manda el momento). */
export interface ResiduoConEl {
  visto: boolean;
  respuestas: readonly ('mentir' | 'detener' | 'gaslight' | 'confundir' | 'ignorar')[];
  mentiraOk: boolean | null;
  /** qué tan blanca le quedó la verga con lo del otro (0 a 1) */
  mancha?: number;
}

/**
 * Termina el acto con él. Le sube la ternura y le baja la sospecha… salvo que traigas el rastro
 * del otro y lo haya visto: entonces depende de lo que le respondiste.
 * - mentir: según la excusa y lo blanca que la trae; si no te cree, +15 y ficha; si te cree, se calma (−8).
 * - detener: lo dejas sin venirse (quiebre +10) y se queda con la duda.
 * - gaslight: se lo cree (sospecha −20, quiebre −5).
 * - confundir: −5; la mancha sigue.
 * - ignorar (o no responder): +15 y te pregunta al final.
 * Entre más blanca le quedó la verga (`mancha`), más le pega: sube la sospecha y, si no se cerró,
 * el quiebre; aunque te crea, si la trae muy blanca se queda pensando.
 */
export function terminarConEl(e: Estado, final: Final, alcanzado: number, segundos: number, residuo: ResiduoConEl | undefined, nombreOtro: string, rng: Rng = Math.random): Resultado {
  const n = e.nombre;
  const motivos: { icono: string; texto: string }[] = [];
  let s: Estado = { ...e, escena: null, enActo: false };
  let frase: string = final === 'parado' ? FIN_CON_EL.parado : FIN_CON_EL.completo;
  let sospecha = final === 'completo' ? -6 : 4;
  let quiebre = 0;
  let tierno = final === 'completo' ? 18 : 2;
  const sat = Math.max(1, Math.round(3 + Math.min(6, segundos / 40)));
  if (residuo?.visto) {
    const r = residuo.respuestas;
    const sabe = FIN_CON_EL.sabe.replaceAll('{p}', nombreOtro);
    if (r.includes('detener')) {
      quiebre += 10;
      sospecha += 8;
      s = { ...s, sabe: [...s.sabe, sabe].slice(-12) };
    }
    if (r.includes('mentir')) {
      if (residuo.mentiraOk) {
        // te creyó: se calmó y siguió; le baja la sospecha
        sospecha -= 8;
        quiebre -= 2;
        motivos.push({ icono: '🤥', texto: 'Se creyó tu mentira' });
      }
      else {
        sospecha += 15;
        s = { ...s, sabe: [...s.sabe, sabe].slice(-12) };
      }
    }
    if (r.includes('gaslight')) {
      sospecha -= 20;
      quiebre -= 5;
      frase = FIN_CON_EL.creyo;
      motivos.push({ icono: '🌀', texto: 'Le hiciste creer que lo imaginó' });
    }
    if (r.includes('confundir')) sospecha -= 5;
    const mancha = Math.max(0, Math.min(1, residuo.mancha ?? 0));
    const cerro = r.includes('gaslight') || r.includes('detener') || (r.includes('mentir') && residuo.mentiraOk);
    // lo blanca que la trae: aunque se cierre, le queda la imagen
    sospecha += Math.round(mancha * (cerro ? 6 : 14));
    if (!cerro) quiebre += Math.round(mancha * 8);
    if (mancha >= 0.5) motivos.push({ icono: '🤍', texto: 'Se le quedó blanca la verga' });
    if (!cerro) {
      sospecha += 15;
      frase = LINEAS_RESIDUO.pregunta;
      s = { ...s, chat: [...s.chat, { id: `m${s.n + 1}`, de: 'el', texto: LINEAS_RESIDUO.pregunta.replaceAll('{n}', n).replace(/^«([^»]+)».*$/, '$1'), en: s.dia * 1440 + s.reloj, leido: false }], n: s.n + 1 };
    } else if (final !== 'parado' && !r.includes('gaslight')) frase = mancha >= 0.6 ? FIN_CON_EL.embarrado : FIN_CON_EL.conRastro;
    tierno = Math.min(tierno, 6);
    s = { ...s, cuenta: { ...s.cuenta, vistos: s.cuenta.vistos + 1 } };
  }
  s = {
    ...s,
    sospecha: clamp(s.sospecha + sospecha),
    quiebre: clamp(s.quiebre + quiebre),
    tierno: clamp(s.tierno + tierno),
    sat: s.sat + sat,
    satCiclo: s.satCiclo + sat,
    rastros: { ...s.rastros, despeinada: s.rastros.despeinada || alcanzado >= 70 },
  };
  if (final === 'completo') motivos.push({ icono: '🤍', texto: 'Con él' });
  s = avanzar(s, final === 'parado' ? 8 : 30);
  const nota = frase.replaceAll('{n}', n);
  s = { ...s, ultima: nota, log: log(s, nota) };
  void rng;
  return { estado: s, ganado: sat, motivos, final, frase: nota };
}
