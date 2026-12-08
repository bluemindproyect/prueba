'use client';

import { useEffect, useRef, useState } from 'react';
import { POSES, ROPA_BIKINI, ROPA_DESNUDA, PIEL, PIEL_SOMBRA } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose, Ropa } from '../chica/chica-cuerpo-ropa-y-poses';
import { CHICO_PARADO } from '../chico/chico-cuerpo-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { Cuarto } from '../escenario/escenario-cuartos-dibujo';
import { SC, SE, poner } from '../escenario/escenario-caminar';
import { Mamada as MamadaJuego } from './escena-mamada';
import { nivelDe as nivelMamada, zoomDe } from '../reacciones/reacciones-mamada';
import type { Estado as EstadoMamada, ResultadoM } from '../reacciones/reacciones-mamada';
import { ELLA_AGACHA, ELLA_TRAGA, EL_MANOS, SEPARACION, T_BAJAR, Y_RODILLAS, anticipo, fondo, mezclaChico, mezclaPose, posesDe, profundidadDe, vaiven as vaivenM } from '../animaciones/animacion-mamada';
import { REACCIONES, elegirReaccion } from '../reacciones/reacciones-momento-a-solas';
import type { Reaccion } from '../reacciones/reacciones-momento-a-solas';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import type { Escena, Look } from '../datos/datos-lugares-personas-y-tiempos';
import { gestoPorId } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ALTO, PISO, esconditeDe } from '../escenario/escenario-cuartos-medidas';
import type { Final, Plan } from '../reacciones/reacciones-momento-a-solas';
import { climaxDe, lineaDe, ropaDe } from '../datos/frases-del-momento';
import type { Tramo } from '../datos/frases-del-momento';
// Los cuerpos son 3D: se proyectan con una cámara y caen solos en el mismo marco (x = 120, piso = 438).
import { ELLA_3D, articulaciones3D, hombre3D, poseDeElla, poseDeEl, ropaDeElla, dibujarCuerpo3D } from '../cuerpo3d/cuerpo-3d';
import { manchasSvg } from '../cuerpo3d/manchas';
import type { DondeManchas } from '../cuerpo3d/manchas';
import { ACTOS, variable } from '../ajustes/ajustes';
import { LINEAS_RESIDUO, RESPUESTAS_RESIDUO } from '../datos/textos-lenceria';
import type { RespuestaResiduo } from '../datos/textos-lenceria';
import { cn } from '@/lib/cn';
import styles from '../juego-principal.module.css';
import hud from '../ui/sistemas-hud.module.css';

/** Lo que pasó con el rastro del otro cuando estabas con él. */
export interface ResiduoFin {
  /** él lo vio */
  visto: boolean;
  respuestas: RespuestaResiduo[];
  /** la mentira se sostuvo (null si no mentiste) */
  mentiraOk: boolean | null;
}


/**
 * El momento a solas. No tiene tiempo límite: el ritmo lo eliges tú y termina cuando tú quieras.
 * Si él llega, eliges parar o seguir; si sigues, él reacciona (se va, se queda, grita, se enoja o
 * llora) y se siente mal, pero la escena no se corta.
 *
 * Si te arrodillas, entra el minijuego y el escenario se coloca solo: ella abajo con las
 * rodillas dobladas y él inclinado con las manos en su cabeza. Los brazos de él los pinta el
 * cuerpo 3D, que se dibuja después de ella, así que las manos se ven encima de su cabeza.
 */

type Fase = 'sube' | 'pasos' | 'decide' | 'frente' | 'parando' | 'mamada';
/** El acto que eliges tú. La mamada va aparte (es el minijuego). */
type ActoMomento = 'cerca' | 'abrazo' | 'beso' | 'depie' | 'perrito';
const ACTOS_MOMENTO: [ActoMomento, string, string][] = [
  ['cerca', '🫦', 'Acercarte'],
  ['abrazo', '🤍', 'Abrazo'],
  ['beso', '💋', 'Beso'],
  ['depie', '🔥', 'De pie'],
  ['perrito', '🐾', 'Perrito'],
];
/** Cuánto sube la excitación en cada acto (se multiplica por el ritmo y la intensidad). */
const SUBE_ACTO: Record<ActoMomento, number> = { cerca: 0.25, abrazo: 0.6, beso: 0.8, depie: 1.1, perrito: 1.3 };
type Ritmo = 'lento' | 'firme' | 'rapido';

const g = (id: string): Gesto => gestoPorId(id) ?? (gestoPorId('neutra') as Gesto);

// Las poses y los números del momento vienen de `ajustes/ajustes.json` → `actos.momento`. Edítalos en /editor.
const MO = ACTOS.momento;
const poseDe = (id: string, otra: Pose): Pose => POSES.find((p) => p.id === id) ?? otra;
const ABRAZO: Pose = MO.ella.ABRAZO;
const BESO: Pose = MO.ella.BESO;
const CERCA: Pose = poseDe(MO.poseCerca, POSES[0]);
const COMO_SI_NADA: Pose = poseDe(MO.poseComoSiNada, POSES[0]);
// Él está volteado hacia ella: su brazo «der» es el que la abraza.
const ABRAZO_EL: PoseChico = MO.el.ABRAZO_EL;
const BESO_EL: PoseChico = MO.el.BESO_EL;
const DETRAS_EL: PoseChico = MO.el.DETRAS_EL;
const ENCIMA_EL: PoseChico = MO.el.ENCIMA_EL;

/** De perrito: ella doblada hacia el lado contrario a él, él encima de su cadera. */
const PERRO_ELLA: Pose = MO.ella.PERRO_ELLA;
const PERRO_EL: PoseChico = MO.el.PERRO_EL;

/** Posturas explícitas de pie: se van turnando cuando ya están desnudos. */
const FUERTES: readonly Pose[] = MO.posesFuertes.map((id) => poseDe(id, BESO));

// Se desnudan con la excitación: primero el top, después todo.
const ROPA_TOP_FUERA: Ropa = { ...ROPA_BIKINI, vestido: PIEL, sombra: PIEL_SOMBRA };

/** La ropa de él mientras no está desnudo. */
const ROPA_EL = { arriba: '#5a6b86', abajo: '#3a4254', zapatos: '#2a2320' };

/** Cómo se para él según lo que hace al verlos. */
const POSE_REACCION: Record<Reaccion, PoseChico> = MO.reaccionesEl;

const lerp = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));

/** Cuánto se mece la pareja (segundos por vaivén) según el ritmo. */
const MECER: Record<Ritmo, number> = MO.mecer;
/** Velocidad del empuje de perrito, en radianes por segundo. */
const EMPUJE: Record<Ritmo, number> = MO.empuje;
/** Cuánto sube la excitación por segundo con cada ritmo (de 0 a 96). */
const SUBE: Record<Ritmo, number> = MO.sube;
const SUBE_RITMO: Record<Ritmo, string> = { lento: '›', firme: '››', rapido: '›››' };
const NOMBRE_RITMO: Record<Ritmo, string> = MO.nombreRitmo;
/** La excitación nunca llega sola al final: el momento dura lo que tú quieras. */
const TOPE = variable('momento', 'TOPE', 96);
/** Excitación (0 a 100) a la que él termina solo. 100 o más: solo cuando aprietas «Terminar». */
const TERMINA_EN = Math.min(100, variable('momento', 'TERMINA_EN', 100));
/** Segundos después de que él termina en que la escena se cierra sola (0 = sigue hasta que tú termines). */
const ACABA_TRAS = variable('momento', 'ACABA_TRAS', 0);

/** Ángulo de cámara: tres cuartos, para que se les vea la cara y el cuerpo a la vez. */
const GIRO = variable('momento', 'GIRO', 62);
/** Picado leve: se ve el piso y el cuerpo no queda plano. */
const ELEV = variable('momento', 'ELEV', 7);
/** Distancia entre los dos de perrito (ella en cuatro, él arrodillado detrás). */
const SEP_PERRITO = variable('momento', 'SEPARACION_PERRITO', 22);

interface Props {
  escena: Escena;
  ancho: number;
  luz: 0 | 1 | 2;
  lugar: string;
  otro: { nombre: string; look: Look };
  nombreEl: string;
  etapa: number;
  sospecha: number;
  plan: Plan;
  /** es con él (Daniel): nadie más entra */
  conEl?: boolean;
  /** traes el rastro del otro de hoy: se le ve en la verga a él y sale el globo */
  residuo?: { nombre: string; look: Look } | null;
  /** la lencería que traes puesta */
  lenceria?: { color: string; encaje: string; mancha: number } | null;
  /** cambia cuando él entra desde afuera (abriste la puerta o llegó el cerrajero) */
  entra?: number;
  onFin: (final: Final, alcanzado: number, reaccion?: Reaccion, mamada?: ResultadoM, segundos?: number, residuo?: ResiduoFin) => void;
}

export function Momento({ escena, ancho, luz, lugar, otro, nombreEl, etapa, plan, conEl = false, residuo = null, lenceria = null, entra = 0, onFin }: Props) {
  const [t, setT] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>('firme');
  const ritmoRef = useRef<Ritmo>('firme');
  ritmoRef.current = ritmo;
  const [fase, setFase] = useState<Fase>('sube');
  const [desde, setDesde] = useState(0); // segundos desde que cambió la fase
  const [linea, setLinea] = useState(plan.publico ? 'Le bajas el pantalón ahí mismo.' : 'Cierras la puerta.');
  // El rastro del otro: cuándo lo vio él, qué le respondiste y si el globo sigue.
  const [vio, setVio] = useState(false);
  const [globo, setGlobo] = useState(false);
  const [panelResiduo, setPanelResiduo] = useState(false);
  const resp = useRef<ResiduoFin>({ visto: false, respuestas: [], mentiraOk: null });
  const [reaccion, setReaccion] = useState<Reaccion | null>(null);
  const [mm, setMm] = useState<EstadoMamada | null>(null);
  // Tú eliges el acto y la intensidad; él termina solo cuando su excitación llega a TERMINA_EN.
  const [acto, setActo] = useState<ActoMomento>('cerca');
  const actoRef = useRef<ActoMomento>('cerca');
  actoRef.current = acto;
  const [enActo, setEnActo] = useState(0); // segundos desde que elegiste el acto
  const [intensidad, setIntensidad] = useState(50);
  const intRef = useRef(50);
  intRef.current = intensidad;
  const mamadaHecha = useRef<ResultadoM | undefined>(undefined);
  // Dónde le dejó las manchas al terminar (se quedan hasta el final de la escena).
  const manchas = useRef<{ donde: DondeManchas; fuerza: number } | null>(null);
  const segundos = useRef(0);
  const tRef = useRef(0);
  tRef.current = t;
  const faseRef = useRef<Fase>('sube');
  const fin = useRef(false);
  const alFin = useRef(onFin);
  alFin.current = onFin;
  // Los id de los degradados y las máscaras del SVG tienen que ser únicos en cada fotograma.
  const uid = useRef(0);
  uid.current += 1;

  const ir = (f: Fase) => {
    faseRef.current = f;
    setFase(f);
    setDesde(0);
  };

  const terminar = (final: Final, espera: number) => {
    if (fin.current) return;
    fin.current = true;
    window.setTimeout(() => alFin.current(final, tRef.current, reaccion ?? undefined, mamadaHecha.current, segundos.current, residuo ? resp.current : undefined), espera);
  };

  // El reloj del momento: la excitación sube con el ritmo y nunca termina sola.
  useEffect(() => {
    const id = window.setInterval(() => {
      setDesde((d) => d + 0.05);
      setEnActo((d) => d + 0.05);
      segundos.current += 0.05;
      const f = faseRef.current;
      // sube con el ritmo, el acto y la intensidad: más intenso, antes termina él
      const k = SUBE[ritmoRef.current] * SUBE_ACTO[actoRef.current] * (0.3 + (1.4 * intRef.current) / 100);
      if (f === 'sube' || f === 'pasos' || f === 'frente') setT((v) => Math.min(Math.max(TOPE, TERMINA_EN), v + k * 0.05));
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  // Si él viene, primero se oyen los pasos y luego abre la puerta.
  useEffect(() => {
    if (fase === 'sube' && plan.entra && plan.publico && t >= plan.en) {
      // ahí mismo y con él en el cuarto: no hay pasos, ya los está viendo
      ir('decide');
      navigator.vibrate?.([30, 60, 30]);
    } else if (fase === 'sube' && plan.entra && !plan.publico && t >= plan.en - 10) {
      ir('pasos');
      navigator.vibrate?.(40);
    } else if (fase === 'pasos' && t >= plan.en) {
      ir('decide');
      navigator.vibrate?.([30, 60, 30]);
    }
  }, [t, fase, plan.entra, plan.en]);

  // Él entra desde afuera: le abriste la puerta o llegó con el cerrajero.
  const entraAntes = useRef(entra);
  useEffect(() => {
    if (entra === entraAntes.current) return;
    entraAntes.current = entra;
    if (conEl || fin.current) return;
    const f = faseRef.current;
    if (f === 'sube' || f === 'pasos' || f === 'mamada') {
      ir('decide');
      navigator.vibrate?.([30, 60, 30]);
    }
  }, [entra, conEl]);

  /** Tú decides cuándo termina. */
  const acabar = () => terminar(reaccion ? 'visto' : 'completo', 0);

  // Él termina solo al llegar a TERMINA_EN; con ACABA_TRAS > 0 la escena se cierra sola después.
  const termino = t >= TERMINA_EN;
  useEffect(() => {
    if (!termino || ACABA_TRAS <= 0) return;
    const id = window.setTimeout(acabar, ACABA_TRAS * 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [termino]);

  /** Él abrió la puerta y decides parar: lo escondes. */
  const parar = () => {
    ir('parando');
    terminar(reaccion ? 'visto' : 'parado', 2900);
  };

  /** Él abrió la puerta y decides seguir: él reacciona, pero la escena sigue. */
  const seguir = () => {
    setReaccion(elegirReaccion(etapa));
    ir('frente');
  };

  /** Le respondes cuando ve el rastro del otro. */
  const responder = (r: RespuestaResiduo) => {
    resp.current = { ...resp.current, respuestas: [...resp.current.respuestas, r] };
    const n = (x: string) => x.replace(/\{n\}/g, nombreEl);
    if (r === 'mentir') {
      // Funciona si no te toca ahí; de pie o de perrito te toca, y casi siempre se cae.
      const ok = acto === 'cerca' || acto === 'abrazo' || acto === 'beso' || Math.random() < 0.3;
      resp.current = { ...resp.current, mentiraOk: ok };
      setLinea(n(ok ? LINEAS_RESIDUO.mentirBien : LINEAS_RESIDUO.mentirMal));
      if (ok) setGlobo(false);
      setPanelResiduo(!ok);
    } else if (r === 'gaslight') {
      setIntensidad((x) => Math.min(100, x + 25));
      setRitmo('rapido');
      setLinea(n(LINEAS_RESIDUO.gaslight));
      setGlobo(false);
      setPanelResiduo(false);
    } else if (r === 'detener') {
      setLinea(n(LINEAS_RESIDUO.detener));
      setGlobo(false);
      setPanelResiduo(false);
      ir('parando');
      terminar('parado', 2900);
    } else if (r === 'confundir') {
      setActo('perrito');
      setEnActo(0);
      setLinea(n(LINEAS_RESIDUO.confundir));
      setPanelResiduo(false);
    } else {
      setLinea(n(LINEAS_RESIDUO.ignorar));
      setPanelResiduo(false);
    }
    navigator.vibrate?.(20);
  };

  /** Eliges un acto; si tocas el que ya está, lo paras (vuelves a solo acercarte). */
  const elegirActo = (a: ActoMomento) => {
    setActo((x) => (x === a && a !== 'cerca' ? 'cerca' : a));
    setEnActo(0);
    navigator.vibrate?.(15);
  };
  const puedeActo = fase === 'sube' || fase === 'pasos' || fase === 'frente';

  /** Se arrodilla: entra el minijuego. */
  const empezarMamada = () => {
    if (faseRef.current !== 'sube') return;
    setMm(null);
    ir('mamada');
    navigator.vibrate?.(30);
  };

  /** El minijuego terminó: cuenta en el resultado y el momento sigue. */
  const alMamada = (r: ResultadoM) => {
    mamadaHecha.current = r;
    window.setTimeout(() => ir('sube'), 3200);
  };

  // Lo que hace él cuando los ve: la reacción avanza por sus frases y caras.
  const r = reaccion ? REACCIONES[reaccion] : null;
  const pasoReaccion = r ? Math.min(r.frases.length - 1, Math.floor(desde / 4.5)) : 0;
  const seFue = reaccion === 'seVa' && desde > 6;

  // Dónde está todo.
  const esc = esconditeDe(escena);
  const escX = Math.round(ancho * esc.x);
  // La cámara se cierra sobre la pareja según sube la excitación.
  const elVisible = (fase === 'decide' || fase === 'frente' || fase === 'parando') && !seFue;
  const mamando = fase === 'mamada';
  const zoomM = mm ? zoomDe(mm) : 0;
  // Ya se vino y pasó la corrida: ella traga y respira.
  const pasoElFinal = !!mm && mm.orgasmos > 0 && mm.fase === 'activo';
  const ventana = Math.round((430 - Math.min(140, (mamando ? 60 : t) * 1.4)) * (1 - 0.3 * zoomM));
  const foco = escX - 130;
  const x0 = Math.max(0, Math.min(ancho - ventana, foco - ventana / 2));
  const centro = x0 + ventana / 2;
  const puertaX = centro - 216;
  // Arrodillada la acción está en la cadera: la cámara baja con ella.
  const altoM = mamando ? ALTO : ALTO;
  const y0M = mamando ? Math.min(PISO - 200, 60 + zoomM * 40) : 0;

  const separados = fase === 'parando';
  // De perrito cuando tú lo eliges, salvo cuando él entra o ella se aparta.
  const perrito = !separados && fase !== 'decide' && !mamando && acto === 'perrito';
  // El empuje: va y viene con el ritmo. Mueve al otro hacia ella y a ella un poco.
  const vaiven = perrito ? Math.sin(enActo * EMPUJE[ritmo] * (0.7 + intensidad / 170)) : 0;
  const d = separados ? 0 : perrito ? SEP_PERRITO + vaiven * 2.4 : acto === 'cerca' ? 60 : acto === 'abrazo' ? 40 : acto === 'beso' ? 34 : 28;
  // Arrodillada la separación la manda SEPARACION, no el termómetro.
  const ellaX = mamando ? centro - SEPARACION / 2 : separados ? centro - 34 : centro - d / 2 - vaiven * 1.6;
  const otroX = mamando ? centro + SEPARACION / 2 : separados ? lerp(centro + 34, escX, desde / 0.9) : centro + d / 2 - vaiven * 3.2;
  const otroOculto = separados && desde > 0.9;

  const fase4 = t < 20 ? 0 : t < 45 ? 1 : t < 75 ? 2 : 3;
  // La mamada: se arrodilla (T_BAJAR) y luego sigue el vaivén según lo cerca que está él.
  const bajaK = suaveBajar(desde / T_BAJAR);
  const vv = vaivenM(desde, ritmo);
  const env = fondo(ritmo) + (1 - fondo(ritmo)) * vv;
  const profM = mm?.fase === 'corrida' ? 'garganta' : profundidadDe(mm ? nivelMamada(mm) : 0);
  const posesM = posesDe(profM, env);
  const poseEllaM = desde < T_BAJAR ? mezclaPose(POSES[0], ELLA_AGACHA, bajaK) : pasoElFinal ? ELLA_TRAGA : posesM.ella;
  const poseOtroM: PoseChico = desde < T_BAJAR ? mezclaChico(CHICO_PARADO, EL_MANOS, bajaK) : pasoElFinal ? EL_MANOS : posesM.el;
  const subeM = Y_RODILLAS * SE * (desde < T_BAJAR ? anticipo(desde / T_BAJAR) : 1);
  const caraElla =
    mamando
      ? (poseEllaM.cara ?? 'ojoscerrados')
      : fase === 'decide'
      ? 'sorpresaella'
      : fase === 'parando'
        ? desde > 1.2
          ? 'dulce'
          : 'nervios'
        : fase === 'frente' && desde < 1.5
          ? 'burla'
          : acto === 'cerca'
            ? 'nervios'
            : acto === 'abrazo' || acto === 'beso'
              ? 'deseoella'
              : intensidad >= 75
                ? 'gemido'
                : intensidad >= 45
                  ? 'jadeo'
                  : 'ojoscerrados';
  const caraOtro =
    mamando
      ? profM === 'garganta' || pasoElFinal ? 'rendido' : 'embobado'
      : fase === 'decide' || fase === 'parando' || (fase === 'frente' && desde < 3)
      ? 'miedo'
      : fase === 'frente'
        ? 'avergonzado'
        : acto === 'cerca'
          ? 'nervioso'
          : acto === 'abrazo' || acto === 'beso'
            ? 'embobado'
            : 'rendido';
  const poseElla = mamando
    ? poseEllaM
    : separados
    ? COMO_SI_NADA
    : perrito
      ? PERRO_ELLA
      : acto === 'cerca'
        ? CERCA
        : acto === 'abrazo'
          ? ABRAZO
          : acto === 'beso'
            ? BESO
            : FUERTES[Math.floor(enActo / 5) % FUERTES.length];
  const poseOtro: PoseChico = mamando
    ? poseOtroM
    : separados
    ? { ...CHICO_PARADO, paso: desde < 0.9 ? Math.sin(desde * 18) : 0 }
    : perrito
      ? PERRO_EL
      : acto === 'cerca'
        ? CHICO_PARADO
        : acto === 'abrazo'
          ? ABRAZO_EL
          : acto === 'beso'
            ? BESO_EL
            : Math.floor(enActo / 5) % 2 === 0
              ? DETRAS_EL
              : ENCIMA_EL;

  const caraEl =
    fase === 'decide'
      ? etapa >= 2 ? 'receloso' : 'curioso'
      : fase === 'frente' && r
        ? r.caras[Math.min(r.caras.length - 1, pasoReaccion)]
        : desde > 1.6 ? 'sospechosoleve' : 'extrañado';

  const mecer = separados || mamando || fase === 'decide' ? 0 : MECER[ritmo] * [1.25, 1.1, 1, 0.9][fase4];
  const corazones = separados || mamando || fase === 'decide' ? 0 : [0, 3, 6, 9][fase4];
  const oscuro = 0.06 + t * 0.0034;
  const bpm = Math.round(76 + t * 0.7 + (ritmo === 'rapido' ? 10 : ritmo === 'lento' ? -4 : 0));
  const nivel = 1 + Math.floor((t / 100) * 7);
  const colorTermo = t < 35 ? '#86c8ea' : t < 70 ? '#e88fb0' : '#e0457b';

  // Cuánta ropa queda y qué se lee: sube con el termómetro y cambia con el ritmo.
  // ...y lo que pide el acto: para el beso ya sin top, de pie o de perrito sin nada.
  const tramoActo = acto === 'depie' || acto === 'perrito' ? 3 : acto === 'beso' ? 1 : 0;
  const tramo = Math.max(fase4, tramoActo) as Tramo;
  const ropa = ropaDe(tramo);
  const ropaLen: Ropa | null = lenceria ? { tipo: 'bikini', vestido: lenceria.color, sombra: lenceria.encaje, short: lenceria.color, zapatos: ROPA_BIKINI.zapatos } : null;
  const ropaElla = ropa === 'bikini' ? (ropaLen ?? ROPA_BIKINI) : ropa === 'topFuera' ? (ropaLen ? { ...ropaLen, vestido: PIEL, sombra: PIEL_SOMBRA } : ROPA_TOP_FUERA) : ROPA_DESNUDA;
  // A él se le va levantando con el termómetro; sin ropa se le ve.
  const desnudoEl = ropa !== 'bikini' || mamando;
  const ereccion = mamando ? 1 : Math.min(1, 0.3 + t / 90);
  // El rastro del otro se le ve desde que se desnuda; a los pocos segundos él mira hacia abajo.
  const conRastro = conEl && !!residuo && desnudoEl;
  const residuoBr = !conRastro ? 0 : acto === 'depie' || acto === 'perrito' ? 0.45 + 0.55 * Math.abs(Math.sin(enActo * EMPUJE[ritmo] * 0.5)) : 0.55;
  // Él recoge el top del suelo cuando entra.
  const topX = fase === 'frente' ? puertaX + 62 : centro + 92;
  const corrida = t >= TERMINA_EN || (mamando && (mm?.fase === 'corrida' || pasoElFinal));
  // Lo que le deja encima depende de dónde estaba y de la intensidad (más intenso, más).
  if (corrida && !manchas.current) manchas.current = { donde: mamando ? 'cara' : perrito ? 'espalda' : 'pecho', fuerza: 0.6 + intensidad / 100 };
  // Suda más con la intensidad.
  const sudor = Math.min(10, Math.max(0, Math.floor(((t - 45) / 8 + intensidad / 25) * (0.5 + intensidad / 100))));
  // Lo que chorrea: desde que se pone de perrito hasta que él entra o ella se aparta.
  const chorrea = perrito && enActo >= 4;
  const charco = perrito ? Math.min(26, Math.max(0, (enActo - 4) * 1.4)) : 0;

  // --- 3D: se traduce todo lo de arriba a cuerpos, ropa y cámara ---
  const pjElla = ELLA_3D;
  const pjEl = hombre3D(otro.look);
  // De pie se miran; cuando él entra o ella se aparta, ella gira hacia la puerta.
  // De perrito le da la espalda (en cuatro, mirando al otro lado).
  const ellaGira = perrito ? GIRO + 180 : fase === 'decide' || fase === 'frente' || fase === 'parando' ? -GIRO : GIRO;
  // él la sigue mirando aunque ella se voltee para el perrito
  const otroGira = perrito ? -GIRO : -ellaGira;
  // Solo de perrito se apoya en el piso (el apoyo la inclina sola hasta que las manos tocan el suelo).
  // Arrodillada (mamada) va derecha: con apoyo se tumbaba en el piso.
  const apoyoElla = mamando ? 0 : perrito ? Math.min(1, Math.max(0, enActo / 1.2)) : 0;
  const poseElla3D = { ...poseDeElla(poseElla), apoyo: apoyoElla };
  // Se le levanta con la excitación; después de terminar baja un poco.
  const poseOtro3D = poseDeEl({ ...poseOtro, ereccion: corrida && !mamando ? 0.55 : ereccion });
  const ropaElla3D = ropaDeElla(ropaElla, ELLA_3D.c.piel);
  const encaje3D = lenceria && ropa !== 'desnuda' ? { color: lenceria.encaje, mancha: lenceria.mancha } : undefined;
  // El otro con su propia ropa (la de su `look`); Daniel, el que entra, con la suya.
  const ropaEl3D = desnudoEl ? null : { arriba: otro.look.ropa, abajo: otro.look.pantalon, zapatos: ROPA_EL.zapatos };
  const pjDaniel = hombre3D(LOOK_EL);
  const ropaDaniel = { arriba: LOOK_EL.ropa, abajo: LOOK_EL.pantalon, zapatos: ROPA_EL.zapatos };
  // Mojada y despeinada: la cara 3D lo cuenta con el sudor y el brillo.
  const gestoElla = g(caraElla);
  const gestoEllaFinal: Gesto = t >= 78 - intensidad * 0.4 ? { ...gestoElla, extras: [...gestoElla.extras, 'sudor', 'brillo'] as Gesto['extras'] } : gestoElla;

  // Jadea (el pecho sube y baja rápido) cuando el acto ya va en serio y la intensidad es alta.
  const jadea = !separados && fase !== 'decide' && t >= 30 && intensidad >= 45;
  // Ella, con sus manchas si ya terminó él.
  const ellaSvg = (
    <g transform={poner(ellaX, 1, SE, mamando ? subeM : 0)}>
      <g
        className={jadea ? styles.jadea : undefined}
        style={jadea ? { animationDuration: `${(1.25 - intensidad / 125).toFixed(2)}s` } : undefined}
        dangerouslySetInnerHTML={{
          __html: dibujarCuerpo3D(pjElla, poseElla3D, { gesto: gestoEllaFinal, uid: `e${uid.current}`, giro: ellaGira, elev: ELEV, ropaElla: ropaElla3D, encaje: encaje3D }),
        }}
      />
      {manchas.current && <g dangerouslySetInnerHTML={{ __html: manchasSvg(articulaciones3D(pjElla, poseElla3D, ellaGira, ELEV), manchas.current.donde, 1, manchas.current.fuerza) }} />}
    </g>
  );

  // Él mira hacia abajo y lo ve: sale el globo con el otro y tus respuestas.
  useEffect(() => {
    if (!conRastro || vio) return;
    const id = window.setTimeout(() => {
      setVio(true);
      setGlobo(true);
      setPanelResiduo(true);
      resp.current = { ...resp.current, visto: true };
      setLinea(LINEAS_RESIDUO.ve.replace(/\{n\}/g, nombreEl));
      navigator.vibrate?.([20, 40, 20]);
    }, 2600);
    return () => window.clearTimeout(id);
  }, [conRastro, vio, nombreEl]);

  // La frase cambia sola cada ~5 s mientras la escena sigue; al final se queda una.
  useEffect(() => {
    if (fase === 'pasos' || fase === 'decide' || fase === 'parando' || fase === 'frente' || fase === 'mamada') return;
    setLinea((l) => lineaDe(tramo, ritmo, Math.random, l, escena));
    const id = window.setInterval(() => setLinea((l) => lineaDe(tramo, ritmo, Math.random, l, escena)), 5200);
    return () => window.clearInterval(id);
  }, [tramo, ritmo, fase, escena]);

  const texto =
    fase === 'mamada'
      ? mm?.fase === 'corrida' ? 'No pares.' : pasoElFinal ? 'Lo sueltas.' : 'Te arrodillas frente a él.'
      : fase === 'pasos'
      ? 'Se oyen pasos…'
      : fase === 'decide'
        ? `${nombreEl} abre la puerta.`
        : fase === 'frente' && r
          ? r.frases[pasoReaccion].replace(/\{n\}/g, nombreEl)
          : fase === 'parando'
            ? conEl
              ? linea
              : otroOculto
                ? `Lo escondes en ${esc.nombre}.`
                : 'Rápido…'
            : linea;

  return (
    <div className={styles.momento} role="dialog" aria-label="El momento">
      <div className={styles.momentoEscena}>
      {globo && residuo && (
        <div className={hud.globo} style={{ animationDuration: `${(60 / bpm).toFixed(2)}s`, opacity: linea.includes('«') ? 0.35 : 0.85 }} aria-label={`El recuerdo de ${residuo.nombre}`}>
          <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden>
            {/* ella acostada y el otro encima, en silueta */}
            <ellipse cx="48" cy="70" rx="34" ry="7" fill="#f3d6c6" opacity="0.7" />
            <circle cx="18" cy="64" r="6" fill="#f3d6c6" opacity="0.75" />
            <path d="M22 56 Q48 44 76 56 L78 62 Q48 52 22 62Z" fill={residuo.look.piel} opacity="0.9" />
            <circle cx="20" cy="50" r="7" fill={residuo.look.pelo} opacity="0.9" />
            <path d="M70 58 Q82 52 86 64" stroke={residuo.look.piel} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85" />
          </svg>
        </div>
      )}
      <svg className={styles.svg} viewBox={`${x0} ${y0M} ${ventana} ${altoM}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={texto}>
        <Cuarto escena={escena} ancho={ancho} luz={luz} />
        {/* la sombra de él, alargada en el suelo desde la puerta */}
        {elVisible && (
          <path
            d={`M${puertaX + 34} ${PISO} L${puertaX + 128} ${PISO - 4} L${puertaX + 158} ${PISO - 174} L${puertaX + 58} ${PISO - 178} Z`}
            fill="#000"
            opacity="0.16"
            pointerEvents="none"
          />
        )}
        {/* la puerta por la que puede entrar él */}
        <g>
          <rect x={puertaX} y={PISO - 172} width="66" height="172" rx="3" fill="#1b1420" />
          {fase === 'pasos' && <rect x={puertaX + 4} y={PISO - 6} width="58" height="6" className={styles.rendija} />}
          <rect
            x={puertaX + 4}
            y={PISO - 166}
            width={elVisible ? 14 : 58}
            height="166"
            rx="2"
            fill="#6b5240"
            className={fase === 'pasos' ? styles.tiembla : undefined}
          />
          {!elVisible && <circle cx={puertaX + 50} cy={PISO - 84} r="4" fill="#c9a86a" />}
        </g>
        {/* la ropa tirada en el suelo */}
        {t >= 20 && (
          <g transform={`translate(${topX} ${PISO - 5})`}>
            <path d="M-9 0 L-5 -6 M9 0 L5 -6" stroke={ROPA_BIKINI.vestido} strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <ellipse cx="-5.5" cy="0" rx="5" ry="3.4" fill={ROPA_BIKINI.vestido} />
            <ellipse cx="5.5" cy="0" rx="5" ry="3.4" fill={ROPA_BIKINI.vestido} />
          </g>
        )}
        {t >= 45 && (
          <path d={`M${centro - 112} ${PISO - 3} l9 -4 l7 5 l-9 4 z`} fill={ROPA_BIKINI.short} opacity="0.9" />
        )}
        {elVisible && (
          <g className={styles.entra}>
            {/* Si se va, camina hacia la puerta y desaparece. */}
            <g transform={poner(puertaX + 40 - (reaccion === 'seVa' && fase === 'frente' ? Math.max(0, desde - 3) * 30 : 0), 1, SC)}>
              <g
                dangerouslySetInnerHTML={{
                  __html: dibujarCuerpo3D(pjDaniel, poseDeEl(fase === 'frente' && reaccion ? { ...POSE_REACCION[reaccion], paso: reaccion === 'seVa' && desde > 3 ? Math.sin(desde * 9) : 0 } : CHICO_PARADO), {
                    gesto: g(caraEl),
                    uid: `h${uid.current}`,
                    giro: otroGira,
                    elev: ELEV,
                    ropaEl: ropaDaniel,
                  }),
                }}
              />
            </g>
          </g>
        )}
        {/* líneas de velocidad cuando va rápido */}
        {ritmo === 'rapido' && t >= 45 && [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${centro - 58} ${PISO - 214 + i * 32} h-26`}
            stroke="#fff"
            strokeOpacity="0.22"
            strokeWidth="1.4"
            strokeLinecap="round"
            className={styles.veloz}
            style={{ animationDelay: `${i * 0.14}s` }}
          />
        ))}
        <g className={t >= 96 ? styles.espasmo : undefined}>
          <g className={mecer ? styles.mecer : undefined} style={{ transformOrigin: `${centro}px ${PISO}px`, animationDuration: `${mecer || 3}s` }}>
            {/* De pie y de perrito: ella y luego él. En la mamada al revés: él detrás, ella encima (que la
                pierna de él no le tape la cara) y al final solo los brazos de él, con las manos en su cabeza. */}
            {!mamando && ellaSvg}
            <g style={{ opacity: otroOculto ? 0 : 1, transition: 'opacity 0.35s' }}>
              <g transform={poner(otroX, 1, SC)}>
                <g
                  dangerouslySetInnerHTML={{
                    __html: dibujarCuerpo3D(pjEl, poseOtro3D, {
                      gesto: g(caraOtro),
                      uid: `m${uid.current}`,
                      giro: otroGira,
                      elev: ELEV,
                      ropaEl: ropaEl3D,
                      residuo: residuoBr,
                    }),
                  }}
                />
              </g>
            </g>
            {mamando && ellaSvg}
            {mamando && (
              <g transform={poner(otroX, 1, SC)}>
                <g
                  dangerouslySetInnerHTML={{
                    __html: dibujarCuerpo3D(pjEl, poseOtro3D, { gesto: g(caraOtro), uid: `mb${uid.current}`, giro: otroGira, elev: ELEV, ropaEl: ropaEl3D, soloBrazos: true }),
                  }}
                />
              </g>
            )}
          </g>
        </g>
        {/* el calor en la piel */}
        <ellipse cx={centro} cy={PISO - 150} rx={110} ry={200} fill="#ff7a4d" opacity={Math.min(0.32, t * 0.0032)} style={{ mixBlendMode: 'soft-light' }} pointerEvents="none" />
        {/* el sudor que se despega */}
        {Array.from({ length: sudor }, (_, i) => (
          <g key={`s${i}`} transform={`translate(${centro - 26 + ((i * 19) % 52)} ${PISO - 250 + ((i * 31) % 130)})`}>
            <path
              d="M0 0 c1.6 2.6 2.2 4 0 5.4 c-2.2 -1.4 -1.6 -2.8 0 -5.4 Z"
              fill="#8ecbea"
              className={styles.sudor}
              style={{ animationDelay: `${(i * 0.7) % 2.6}s` }}
            />
          </g>
        ))}
        {/* lo que le chorrea por la pierna y el charco que deja */}
        {chorrea && (
          <>
            <ellipse cx={ellaX + 24} cy={PISO - 2} rx={charco} ry={charco * 0.2} fill="#eef3f6" opacity="0.75" pointerEvents="none" />
            <path
              d={`M${ellaX + 22} ${PISO - 150} q3 10 -1 20 q-4 10 1 22`}
              fill="none"
              stroke="#eef3f6"
              strokeOpacity="0.55"
              strokeWidth="2.6"
              strokeLinecap="round"
              pointerEvents="none"
            />
            {[0, 1, 2].map((i) => (
              <g key={`c${i}`} transform={`translate(${ellaX + 20 + i * 5} ${PISO - 120 - i * 8})`}>
                <ellipse rx="2.2" ry="3.6" fill="#fff" opacity="0.9" className={styles.sudor} style={{ animationDelay: `${i * 0.55}s` }} />
              </g>
            ))}
          </>
        )}
        {/* la mancha y el goteo del final */}
        {corrida && (
          <>
            <ellipse className={styles.mancha} cx={centro - 44} cy={PISO - 2} rx="24" ry="5" fill="#efe7dc" pointerEvents="none" />
            {Array.from({ length: 3 + Math.round(intensidad / 20) }, (_, i) => i).map((i) => (
              <g key={`g${i}`} transform={`translate(${centro - 14 + ((i * 11) % 26)} ${PISO - 108 - ((i * 13) % 20)})`}>
                <ellipse rx="1.7" ry="2.6" fill="#fff" opacity="0.9" className={styles.sudor} style={{ animationDelay: `${i * 0.4}s` }} />
              </g>
            ))}
          </>
        )}
        {Array.from({ length: corazones }, (_, i) => (
          <path
            key={i}
            d="M0 4 C-6 -5 -13 2 0 13 C13 2 6 -5 0 4Z"
            className={styles.corazonSube}
            style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}
            transform={`translate(${centro - 40 + ((i * 37) % 80)} ${PISO - 200 - ((i * 23) % 40)})`}
          />
        ))}
        <rect x={x0} y={y0M} width={ventana} height={altoM} fill="#0a0410" opacity={oscuro} pointerEvents="none" />
      </svg>

      </div>

      {/* Tus controles: ritmo y terminar. El momento dura lo que tú quieras. */}
      <div className={styles.momentoTelefono}>
        {fase === 'mamada' && (
          <div className={styles.mamadaCapa}>
            {/* arriba, en su propia fila: no tapa nada del minijuego */}
            <div className={styles.filaMamada}>
              <label className={cn(styles.intensidad, styles.intensidadMamada)}>
                <span>Intensidad</span>
                <input type="range" min={0} max={100} value={intensidad} onChange={(ev) => setIntensidad(Number(ev.target.value))} />
                <b>{intensidad}</b>
              </label>
              <button type="button" className={styles.levantarBtn} onClick={() => ir('sube')}>
                ⬆ Levantarte
              </button>
            </div>
            <MamadaJuego pausada={desde < T_BAJAR} onProgreso={setMm} onFinish={alMamada} intensidad={intensidad} look={otro.look} />
          </div>
        )}
        <div className={styles.controlesMomento}>
          {/* Arriba: dónde están y la excitación (antes flotaban encima de la escena) */}
          <div className={styles.barraMomento}>
            <span className={styles.lugarChip}>{plan.publico ? `👀 ${lugar}${plan.testigos ? ` · ${plan.testigos} mirando` : ''}` : `🔒 ${lugar}`}</span>
            <div className={styles.termoH} role="meter" aria-label="Excitación" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(t)}>
              <i style={{ width: `${t}%`, background: `linear-gradient(90deg, #86c8ea, ${colorTermo})` }} />
              <b style={{ left: `${Math.min(100, TERMINA_EN)}%` }} title="Aquí termina él" />
            </div>
            <span className={styles.latido} style={{ color: colorTermo, animationDuration: `${(60 / bpm).toFixed(2)}s` }}>
              ♥ {nivel}/8
            </span>
          </div>
          {fase === 'pasos' && <p className={styles.avisoMomento}>👣 Se oyen pasos en el pasillo…</p>}
          {fase === 'decide' && (
            <div className={styles.decideFila}>
              <button type="button" className={styles.parar} onClick={parar} data-tour="parar">
                <span>✋</span>Parar
                <small>lo escondes</small>
              </button>
              <button type="button" className={styles.seguir} onClick={seguir} data-tour="seguir">
                <span>💗</span>Seguir
                <small>él los ve</small>
              </button>
            </div>
          )}
          {fase === 'frente' && r && (
            <div className={styles.decideFila}>
              <p className={styles.reaccion}>
                {nombreEl}: <b>{seFue ? 'Se fue' : r.nombre}</b>
              </p>
              <button type="button" className={styles.parar} onClick={parar}>
                <span>✋</span>Parar
                <small>ya no sigues</small>
              </button>
            </div>
          )}
          {corrida && !mamando && <p className={styles.avisoMomento}>💦 {otro.nombre} terminó</p>}
          {panelResiduo && fase !== 'parando' && (
            <div className={hud.residuo} role="group" aria-label="Lo vio">
              {(Object.keys(RESPUESTAS_RESIDUO) as RespuestaResiduo[]).map((k) => (
                <button key={k} type="button" onClick={() => responder(k)}>
                  {RESPUESTAS_RESIDUO[k].texto}
                  <small>{RESPUESTAS_RESIDUO[k].detalle}</small>
                </button>
              ))}
            </div>
          )}

          <p className={styles.controlesTitulo}>Acto · tú lo empiezas y lo cambias</p>
          <div className={styles.actosMomento}>
            {ACTOS_MOMENTO.map(([id, ico, nombre]) => (
              <button key={id} type="button" className={cn(styles.ritmoBtn, acto === id && !mamando && styles.ritmoOn)} aria-pressed={acto === id} onClick={() => elegirActo(id)} disabled={!puedeActo}>
                {ico} {nombre}
              </button>
            ))}
            <button type="button" className={styles.ritmoBtn} onClick={empezarMamada} disabled={fase !== 'sube'}>
              🙇 Arrodillarte
            </button>
          </div>

          <p className={styles.controlesTitulo}>Ritmo</p>
          <div className={styles.ritmos}>
            {(['lento', 'firme', 'rapido'] as const).map((rt) => (
              <button key={rt} type="button" className={cn(styles.ritmoBtn, ritmo === rt && styles.ritmoOn)} aria-pressed={ritmo === rt} onClick={() => setRitmo(rt)} disabled={fase === 'parando' || fase === 'mamada'}>
                {SUBE_RITMO[rt]} {NOMBRE_RITMO[rt]}
              </button>
            ))}
          </div>

          <label className={styles.intensidad}>
            <span>Intensidad</span>
            <input type="range" min={0} max={100} value={intensidad} onChange={(ev) => setIntensidad(Number(ev.target.value))} disabled={fase === 'parando'} />
            <b>{intensidad}</b>
          </label>

          <button type="button" className={styles.terminarBtn} onClick={acabar} disabled={fase === 'parando' || fase === 'decide' || fase === 'mamada'}>
            Terminar
          </button>
          <p className={styles.controlesNota}>Más intensidad: ella suda y jadea más, y él se excita antes y termina con más.</p>
        </div>
      </div>
    </div>
  );
}

/** Suaviza el arranque de la bajada sin saltarse el tirón de `anticipo`. */
function suaveBajar(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}