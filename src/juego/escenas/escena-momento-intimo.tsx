'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { POSES, ROPA_BIKINI, ROPA_DESNUDA, PIEL, PIEL_SOMBRA } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose, Ropa } from '../chica/chica-cuerpo-ropa-y-poses';
import { CHICO_PARADO } from '../chico/chico-cuerpo-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { SC, SE, poner } from '../escenario/escenario-caminar';
import { Mamada as MamadaJuego } from './escena-mamada';
import { nivelDe as nivelMamada } from '../reacciones/reacciones-mamada';
import type { Estado as EstadoMamada, ResultadoM } from '../reacciones/reacciones-mamada';
import { ELLA_AGACHA, ELLA_TRAGA, EL_MANOS, SEPARACION, T_BAJAR, Y_RODILLAS, anticipo, fondo, mezclaChico, mezclaPose, posesDe, profundidadDe, vaiven as vaivenM } from '../animaciones/animacion-mamada';
import { REACCIONES, elegirReaccion } from '../reacciones/reacciones-momento-a-solas';
import type { Reaccion } from '../reacciones/reacciones-momento-a-solas';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import type { Escena, Look } from '../datos/datos-lugares-personas-y-tiempos';
import { gestoPorId } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { caraDeCercaSvg } from '../cuerpo3d/cara-de-cerca';
import { escurreDeElla, escurrePorCamino, FORMAS_DE_ESCURRIR } from '../cuerpo3d/escurrido';
import { PISO, esconditeDe } from '../escenario/escenario-cuartos-medidas';
import type { Final, Plan } from '../reacciones/reacciones-momento-a-solas';
import { lineaDe, ropaDe } from '../datos/frases-del-momento';
import { ACTO_EN_ESCENA, NOMBRE_POSTURA } from '../datos/textos-pantalla-sistemas';
import type { Tramo } from '../datos/frases-del-momento';
// Los cuerpos son 3D: se proyectan con una cámara y caen solos en el mismo marco (x = 120, piso = 438).
import { ELLA_3D, articulaciones3D, contacto3D, hombre3D, poseDeElla, poseDeEl, ropaDeElla, dibujarCuerpo3D, type IntimoElla } from '../cuerpo3d/cuerpo-3d';
import { POSTURAS, aEscena, encajar, esPostura, hondoDe } from '../animaciones/animacion-posturas';
import type { IdPostura } from '../animaciones/animacion-posturas';
import { climaxElla, lineaDePostura, lineaEnLaBoca } from '../datos/frases-de-posturas';
import type { GuionEscena, IdPropia } from '../datos/escenas/escenas-tipos';
import type { PosturaAjuste } from '../ajustes/ajustes';
import { DONDE_VIENE, LLAMADA_ACTO, PAUSA_EL, PREGUNTA_DONDE, VECES_EL, VECES_ELLA } from '../datos/textos-encuentro';
import type { DondeViene } from '../datos/textos-encuentro';
import { YA_VIENE } from '../datos/textos-te-cacha';
import {
  CADA_PREGUNTA,
  DONDE_VACIO,
  PREGUNTAS_LLAMADA,
  SUENA,
  cantidadDe,
  eligeEl,
  indiceVeces,
  opcionesDonde,
  pausaDe,
  pausaEllaDe,
  rearmeElla,
  rearmeMenos,
  sensibleDe,
  subeVoz,
  temblorDe,
} from '../reacciones/encuentro-extra';
import type { ExtraMomento, LlamadaActo } from '../reacciones/encuentro-extra';
import { Burbuja, Medidor, Pildora, partirLinea } from './hud-del-acto';
import type { Camara, Foco } from '../escenario/escenario-caminar';
import { RayosX, VistaDeEl } from './vista-rayos-x';
import { Detalle } from './vista-detalle';
import { PULSO_CORRIDA, PULSOS_CORRIDA } from '../cuerpo3d/verga-2d';
import { manchasSvg } from '../cuerpo3d/manchas';
import { charcoSvg, ondaSvg } from '../cuerpo3d/charco';
import type { DondeManchas } from '../cuerpo3d/manchas';
import { ACTOS, variable } from '../ajustes/ajustes';
import { EXCUSAS_RESIDUO, LINEAS_RESIDUO, PANEL_EXCUSAS, RESPUESTAS_RESIDUO, lineaSabe, pensamientoDe } from '../datos/textos-lenceria';
import type { IdExcusa, MomentoPensamiento, RespuestaResiduo } from '../datos/textos-lenceria';
import { CARA_CONFUSION, CARA_NO_CREE, CARA_VE_RASTRO, creeExcusa, humorAlVer } from '../reacciones/lenceria';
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
  /** qué tan blanca le quedó la verga con lo del otro (0 a 1) */
  mancha?: number;
}


/**
 * El momento a solas, en el mismo cuarto y con la misma cámara del paseo: no es una pantalla
 * aparte. No hay reloj que lo empuje: la excitación de él solo sube mientras mantienes apretado el
 * botón y baja despacio si lo sueltas. Cada vez que cruza el límite, él termina, y se puede volver
 * a subir: termina las veces que quieras. Tú decides cuándo se acaba.
 * Si él llega, eliges parar o seguir; si sigues, él reacciona (se va, se queda, grita, se enoja o
 * llora) y se siente mal, pero la escena no se corta.
 *
 * Si te arrodillas, entra el minijuego y el escenario se coloca solo: ella abajo con las
 * rodillas dobladas y él inclinado con las manos en su cabeza. Los brazos de él los pinta el
 * cuerpo 3D, que se dibuja después de ella, así que las manos se ven encima de su cabeza.
 */

type Fase = 'sube' | 'pasos' | 'decide' | 'frente' | 'parando' | 'mamada';
/** El acto que eliges tú: los de pie y las posturas (`ajustes.json` → `actos.momento.posturas`). La mamada va aparte (es el minijuego). */
type ActoMomento = 'cerca' | 'abrazo' | 'beso' | 'depie' | IdPostura | IdPropia;
/** Las posturas propias de una escena (sobre su mueble) llevan `x-` al principio. */
const esPropia = (a: string): a is IdPropia => a.startsWith('x-');
const ACTOS_MOMENTO: [ActoMomento, string, string][] = [
  ['cerca', '🫦', 'Acercarte'],
  ['abrazo', '🤍', 'Abrazo'],
  ['beso', '💋', 'Beso'],
  ['depie', '🔥', 'De pie'],
  ...(Object.keys(NOMBRE_POSTURA) as IdPostura[]).filter((id) => id in POSTURAS).map((id): [ActoMomento, string, string] => [id, NOMBRE_POSTURA[id][0], NOMBRE_POSTURA[id][1]]),
];
/** Cuánto sube la excitación en cada acto (se multiplica por el ritmo y la intensidad). */
const SUBE_ACTO: Record<Exclude<ActoMomento, IdPropia>, number> = {
  cerca: 0.25, abrazo: 0.6, beso: 0.8, depie: 1.1,
  perrito: 1.3, misionero: 1.15, piernas: 1.4, encima: 1.35, reves: 1.3, agachada: 1.3, sentada: 1.1, cargada: 1.25,
};
/** Qué tanto entra de pie, de frente (0 la punta, 1 hasta el fondo). */
const HONDO_DEPIE: [number, number] = [0.2, 0.85];
/** En la mamada: qué tanto le entra en la boca en cada profundidad. */
const HONDO_MAMADA: Record<'suave' | 'honda' | 'garganta', [number, number]> = { suave: [0.05, 0.3], honda: [0.15, 0.5], garganta: [0.3, 0.7] };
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

/** Posturas explícitas de pie: se van turnando cuando ya están desnudos. */
const FUERTES: readonly Pose[] = MO.posesFuertes.map((id) => poseDe(id, BESO));

// Se desnudan con la excitación: primero el top, después todo.
const ROPA_TOP_FUERA: Ropa = { ...ROPA_BIKINI, vestido: PIEL, sombra: PIEL_SOMBRA };

/** La ropa de él mientras no está desnudo. */
const ROPA_EL = { arriba: '#5a6b86', abajo: '#3a4254', zapatos: '#2a2320' };

/** Cómo se para él según lo que hace al verlos. */
const POSE_REACCION: Record<Reaccion, PoseChico> = MO.reaccionesEl;

const lerp = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));
/** Una al azar, que no sea la que ya está. */
const otraDe = (xs: readonly string[], evitar = ''): string => {
  const t = xs[Math.floor(Math.random() * xs.length) % xs.length];
  return t === evitar && xs.length > 1 ? xs[(xs.indexOf(t) + 1) % xs.length] : t;
};
/** Dónde quedan las manchas en el cuerpo de ella según dónde se vino. */
const MANCHA_DE: Partial<Record<DondeViene, DondeManchas>> = { cara: 'cara', tetas: 'pecho', espalda: 'espalda' };

/** {n} te llama a la mitad: suena, hablas (con él adentro) o ya colgó y se lee lo último que dijo. */
interface Llamada {
  fase: 'suena' | 'habla' | 'colgo';
  /** segundos de la escena en que empezó la fase */
  desde: number;
  /** qué tan fuerte se te oye (0 a 100); al llegar a 100 se te escapa */
  voz: number;
  tapada: boolean;
  /** hasta cuándo el otro se queda quieto */
  quietoHasta: number;
  oyo: number;
  preguntas: number;
  /** lo último que dijo {n} en el teléfono */
  dice: string;
  contesto: boolean;
  /** cuántas veces te habías venido al contestar */
  vecesElla: number;
}

/** Cuánto se mece la pareja (segundos por vaivén) según el ritmo. */
const MECER: Record<Ritmo, number> = MO.mecer;
/** Velocidad del empuje de perrito, en radianes por segundo. */
const EMPUJE: Record<Ritmo, number> = MO.empuje;
/** Cuánto sube la excitación por segundo con cada ritmo (de 0 a 96). */
const SUBE: Record<Ritmo, number> = MO.sube;
const SUBE_RITMO: Record<Ritmo, string> = { lento: '›', firme: '››', rapido: '›››' };
/** Qué tan rápido se le embarra a él lo del otro, según el ritmo (por segundo, a intensidad media ~ 1/23). */
const EMBARRA: Record<Ritmo, number> = { lento: 0.7, firme: 1, rapido: 1.5 };
/** Qué tanto te sube a ti cada acto (en las posturas donde vas arriba, más). */
const GUSTA_ELLA: Record<string, number> = {
  cerca: 0.1, abrazo: 0.2, beso: 0.35, depie: 0.9,
  perrito: 1, misionero: 0.9, piernas: 1, encima: 1.3, reves: 1.2, agachada: 0.95, sentada: 1.15, cargada: 1,
};
/** Qué tan blanca la tiene que traer para que él se dé cuenta. */
const SE_NOTA = 0.22;
const NOMBRE_RITMO: Record<Ritmo, string> = MO.nombreRitmo;
/** Excitación (0 a 100) a la que él termina. Cada vez que la cruza, termina otra vez. */
const TERMINA_EN = Math.min(100, variable('momento', 'TERMINA_EN', 100));
/** Cuánto más rápido sube mientras mantienes apretado. */
const GANA = variable('momento', 'GANA_SOSTENER', 2.6);
/** Cuánto baja por segundo si lo sueltas. */
const BAJA = variable('momento', 'BAJA_SOLTAR', 1.6);
/** Dónde se queda después de terminar (para la siguiente). */
const REARME = variable('momento', 'REARME', 55);

/** Ángulo de cámara: tres cuartos, para que se les vea la cara y el cuerpo a la vez. */
const GIRO = variable('momento', 'GIRO', 62);
/** Segundos que tarda él en caminar de la puerta a donde los ve. */
const ENTRAR_SEG = 1.6;
/** Picado leve: se ve el piso y el cuerpo no queda plano. */
const ELEV = variable('momento', 'ELEV', 7);

interface Props {
  escena: Escena;
  ancho: number;
  /** la capa del cuarto donde se dibuja la pareja (la pone el escenario) */
  capa: SVGGElement | null;
  /** dónde estaba ella al empezar */
  x: number;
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
  /** las demás opciones (el seguro, esperar…): siguen a la mano arriba del panel */
  extra?: ReactNode;
  /** dónde empieza (px de la ventana) el panel de abajo: el cuarto sube para que no tape a la pareja */
  onTapa?: (y: number | null) => void;
  /** la cámara del cuarto, para poner las burbujas sobre las cabezas */
  camara?: { current: Camara | null };
  /** a dónde se acerca la cámara (se escribe en cada cuadro) */
  foco?: { current: Foco | null };
  /** cambia cuando él entra desde afuera (abriste la puerta o llegó el cerrajero) */
  entra?: number;
  /** x de la puerta por donde entra él (en el cuarto); sin ella, ya estaba ahí */
  puertaEl?: number;
  /** qué tan probable es que {n} te llame a la mitad (0 = no llama) */
  llamaEl?: number;
  /** la escena propia de la situación: dónde empieza, sus posturas y lo que se lee */
  guion?: GuionEscena | null;
  onFin: (final: Final, alcanzado: number, reaccion?: Reaccion, mamada?: ResultadoM, segundos?: number, residuo?: ResiduoFin, veces?: number, vecesElla?: number, extra?: ExtraMomento) => void;
}

export function Momento({ escena, ancho, capa, x, lugar, otro, nombreEl, etapa, plan, conEl = false, residuo = null, lenceria = null, entra = 0, puertaEl, llamaEl = 0, guion = null, extra = null, onTapa, camara, foco, onFin }: Props) {
  const [t, setT] = useState(0);
  // Lo más alto que llegó (la ropa no regresa) y cuántas veces terminó él.
  const tope = useRef(0);
  if (t > tope.current) tope.current = t;
  const [veces, setVeces] = useState(0);
  const vecesRef = useRef(0);
  vecesRef.current = veces;
  const [espasmo, setEspasmo] = useState(false);
  // Lo tuyo: tu propio medidor, cuántas veces te viniste y hasta cuándo sale lo que sueltas.
  const [tElla, setTElla] = useState(0);
  const [vecesElla, setVecesElla] = useState(0);
  const vecesEllaRef = useRef(0);
  vecesEllaRef.current = vecesElla;
  const [espasmoElla, setEspasmoElla] = useState(false);
  const sueltaHasta = useRef(-1);
  // El selector abierto del HUD (solo uno a la vez).
  const [abierto, setAbierto] = useState<'postura' | 'ritmo' | 'rastro' | null>(null);
  // Cuántas veces se vino adentro (se ve por rayos X y le escurre después).
  const [leche, setLeche] = useState(0);
  // Cuál de las formas de escurrir toca: se sortea otra cada vez que alguien se viene.
  const [formaEscurre, setFormaEscurre] = useState(0);
  useEffect(() => setFormaEscurre(Math.floor(Math.random() * FORMAS_DE_ESCURRIR)), []);
  // Los rayos X (ver por dentro) y su vista (lo que ve él).
  const [rayos, setRayos] = useState(true);
  const [vista, setVista] = useState(false);
  const [cerca, setCerca] = useState(true);
  const [detalle, setDetalle] = useState(true);
  // Hasta cuándo le escurre blanco de la boca (segundos de la escena).
  const escurreHasta = useRef(-1);
  // El botón de sostener: mientras está apretado, sube.
  const [aprieta, setAprieta] = useState(false);
  const apretaRef = useRef(false);
  const [centro] = useState(() => Math.max(90, Math.min(ancho - 90, Math.round(x))));
  const [ritmo, setRitmo] = useState<Ritmo>('firme');
  const ritmoRef = useRef<Ritmo>('firme');
  ritmoRef.current = ritmo;
  const [fase, setFase] = useState<Fase>('sube');
  const [desde, setDesde] = useState(0); // segundos desde que cambió la fase
  const [linea, setLinea] = useState(guion ? guion.abre.replace(/\{n\}/g, nombreEl).replace(/\{p\}/g, otro.nombre) : plan.ya ? YA_VIENE.noParan : plan.publico ? 'Le bajas el pantalón ahí mismo.' : 'Cierras la puerta.');
  // El rastro del otro: cuándo lo vio él, qué le respondiste y si el globo sigue.
  const [vio, setVio] = useState(false);
  const [globo, setGlobo] = useState(false);
  const [panelResiduo, setPanelResiduo] = useState(false);
  const resp = useRef<ResiduoFin>({ visto: false, respuestas: [], mentiraOk: null });
  // Lo del otro que ella trae adentro: a él se le embarra la verga cada vez que se la mete.
  const mancha = useRef(0);
  const embarraRef = useRef(false);
  // Cómo se le pone la cara al verlo: lo ve, te cree o no te cree.
  const [rastroCara, setRastroCara] = useState<'ve' | 'cree' | 'noCree' | null>(null);
  const rastroRef = useRef<'ve' | 'cree' | 'noCree' | null>(null);
  rastroRef.current = rastroCara;
  // cuándo se dio cuenta (segundos de la escena)
  const vioEn = useRef(-1);
  const [excusas, setExcusas] = useState(false);
  // Lo que piensas tú de él (se lee un rato y se va).
  const [pensamiento, setPensamiento] = useState<string | null>(null);
  const pensarHasta = useRef(-1);
  // Cuando lo nota, la saca y se la mira un rato: se le ve blanca.
  const mirarHasta = useRef(-1);
  const ultimoPens = useRef('');
  const [reaccion, setReaccion] = useState<Reaccion | null>(null);
  // Segundos desde que él entró al cuarto (−1: no ha entrado). Entrar no detiene nada.
  const [desdeEntro, setDesdeEntro] = useState(-1);
  const entroRef = useRef(false);
  // La puerta por la que entró: se guarda al entrar para que no cambie mientras está ahí.
  const puertaEntro = useRef<number | null>(null);
  const [mm, setMm] = useState<EstadoMamada | null>(null);
  // Tú eliges el acto y la intensidad; él termina solo cuando su excitación llega a TERMINA_EN.
  const [acto, setActo] = useState<ActoMomento>(guion?.posturas[0]?.id ?? 'cerca');
  const actoRef = useRef<ActoMomento>('cerca');
  actoRef.current = acto;
  // Las posturas propias de esta escena y las de siempre, vistas igual desde aquí.
  const guionRef = useRef(guion);
  guionRef.current = guion;
  const propiaDe = (a: ActoMomento) => (esPropia(a) ? (guionRef.current?.posturas.find((p) => p.id === a) ?? null) : null);
  const defDe = (a: ActoMomento): PosturaAjuste | null => (esPropia(a) ? propiaDe(a) : esPostura(a) ? POSTURAS[a] : null);
  const subeDe = (a: ActoMomento): number => (esPropia(a) ? (propiaDe(a)?.sube ?? 1) : SUBE_ACTO[a]);
  const [enActo, setEnActo] = useState(0); // segundos desde que elegiste el acto
  const [intensidad, setIntensidad] = useState(50);
  const intRef = useRef(50);
  intRef.current = intensidad;
  const mamadaHecha = useRef<ResultadoM | undefined>(undefined);
  // Dónde le dejó las manchas al terminar: se van sumando y se quedan hasta el final de la escena.
  const manchas = useRef<{ donde: DondeManchas; fuerza: number }[]>([]);
  // Dónde se viene: la pregunta sale cuando ya va a terminar; si no eliges, decide él.
  const [donde, setDonde] = useState<DondeViene | null>(null);
  const dondeRef = useRef<DondeViene | null>(null);
  dondeRef.current = donde;
  const [pregunta, setPregunta] = useState(false);
  const preguntoRef = useRef(false);
  // Cuántas veces se vino en cada sitio (para el mundo).
  const cuenta = useRef<Record<DondeViene, number>>({ ...DONDE_VACIO });
  // La saca para venirse afuera; la pausa de él después de venirse; tu temblor.
  const fueraHasta = useRef(-1);
  // cuándo empezó a venirse afuera: con esto él palpita, echa los chorros y luego le escurre
  const corridaDesde = useRef(-99);
  // qué tan abierta la tiene él (sube rápido al entrar y baja despacio al salir)
  const abiertaRef = useRef(0);
  const pausaHasta = useRef(-1);
  const tiemblaHasta = useRef(-1);
  const pausaEllaHasta = useRef(-1);
  // {n} te llama a la mitad (solo con el otro, y no siempre).
  const [sonaraEn] = useState(() => (!conEl && Math.random() < llamaEl ? 14 + Math.random() * 30 : -1));
  const [llamada, setLlamadaS] = useState<Llamada | null>(null);
  const llRef = useRef<Llamada | null>(null);
  const setLlamada = (l: Llamada | null) => {
    llRef.current = l;
    setLlamadaS(l);
  };
  const llamadaFin = useRef<LlamadaActo | null>(null);
  // Los temporizadores del clímax no se cancelan con cada cuadro (t cambia cada 50 ms): solo al salir.
  const timers = useRef<number[]>([]);
  const luego = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);
  // Hasta cuándo se queda la línea que acaba de pasar (que no la tape la que se turna sola).
  const fija = useRef(-1);
  const fijar = (linea: string | ((l: string) => string), seg = 4) => {
    fija.current = segundos.current + seg;
    setLinea(linea);
  };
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
    const alcanzado = vecesRef.current > 0 ? Math.max(TERMINA_EN, tope.current) : tope.current;
    const ll = llRef.current;
    const extraFin: ExtraMomento = {
      donde: { ...cuenta.current },
      veces: vecesRef.current,
      vecesElla: vecesEllaRef.current,
      // si seguías en la línea al terminar, cuenta como que colgaste tú
      llamada: llamadaFin.current ?? (ll && ll.fase !== 'suena' ? { contesto: ll.contesto, oyo: ll.oyo, colgo: 'ella' } : null),
    };
    window.setTimeout(() => alFin.current(final, alcanzado, reaccion ?? undefined, mamadaHecha.current, segundos.current, residuo ? { ...resp.current, mancha: mancha.current } : undefined, vecesRef.current, vecesEllaRef.current, extraFin), espera);
  };

  // Sin reloj que empuje: sube solo mientras aprietas y baja despacio si sueltas.
  useEffect(() => {
    const id = window.setInterval(() => {
      setDesde((d) => d + 0.05);
      setEnActo((d) => d + 0.05);
      setDesdeEntro((d) => (d >= 0 ? d + 0.05 : d));
      segundos.current += 0.05;
      // mientras se la mete, lo del otro se le va pegando
      if (embarraRef.current) mancha.current = Math.min(1, mancha.current + 0.0022 * EMBARRA[ritmoRef.current] * (0.6 + intRef.current / 125));
      const f = faseRef.current;
      if (f !== 'sube' && f !== 'pasos' && f !== 'frente') return;
      // sube con el ritmo, el acto y la intensidad: más intenso, antes termina él
      const k = SUBE[ritmoRef.current] * subeDe(actoRef.current) * (0.3 + (1.4 * intRef.current) / 100);
      // recién venido, por un rato no le sube (la pausa crece con las veces)
      const pausa = segundos.current < pausaHasta.current;
      if (apretaRef.current) {
        if (!pausa) setT((v) => v + k * GANA * 0.05);
      } else setT((v) => Math.max(0, v - BAJA * 0.05));
      // tú también subes: con el ritmo, la intensidad y lo que te gusta esa postura
      // cada vez que te vienes quedas más sensible: la siguiente llega más rápido
      const kE = SUBE[ritmoRef.current] * (propiaDe(actoRef.current)?.gusta ?? GUSTA_ELLA[actoRef.current] ?? 0.5) * (0.3 + (1.4 * intRef.current) / 100) * 1.15 * sensibleDe(vecesEllaRef.current);
      // mientras te sacude, no te sube: primero respiras
      if (apretaRef.current) {
        if (segundos.current >= pausaEllaHasta.current) setTElla((v) => v + kE * GANA * 0.05);
      }
      else setTElla((v) => Math.max(0, v - BAJA * 0.6 * 0.05));
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  // Ya va a terminar: te pregunta dónde, y salen los botones (una vez por cada vez que se viene).
  useEffect(() => {
    if (t < 80 || preguntoRef.current || fin.current) return;
    const f = faseRef.current;
    if (f !== 'sube' && f !== 'frente') return;
    preguntoRef.current = true;
    setPregunta(true);
    setAbierto(null);
    if (!(rastroRef.current === 've' || rastroRef.current === 'noCree')) fijar((l) => otraDe(PREGUNTA_DONDE.pide, l), 3);
    navigator.vibrate?.(15);
  }, [t]);

  // Cruza el límite: él termina donde elegiste (o donde quiere él). Cada vez es distinta: la
  // segunda sale más, la tercera le cuesta, y de ahí en adelante casi en seco; después de cada
  // una le toma más volver.
  useEffect(() => {
    if (t < TERMINA_EN) return;
    const a = actoRef.current;
    const metida = (a === 'depie' || !!defDe(a)) && faseRef.current !== 'decide';
    const ops = opcionesDonde(metida, !!defDe(a)?.deEspaldas);
    const elegido = dondeRef.current && ops.includes(dondeRef.current) ? dondeRef.current : eligeEl(ops);
    const vez = vecesRef.current + 1;
    const cant = cantidadDe(vez);
    setVeces(vez);
    setFormaEscurre(Math.floor(Math.random() * FORMAS_DE_ESCURRIR));
    cuenta.current = { ...cuenta.current, [elegido]: cuenta.current[elegido] + 1 };
    if (elegido === 'adentro') setLeche((v) => v + cant);
    else {
      // la saca para venirse afuera: palpita y echa los chorros, y le queda escurriendo un momento
      const conChorros = elegido !== 'boca';
      if (conChorros) corridaDesde.current = segundos.current;
      if (metida) fueraHasta.current = segundos.current + (conChorros ? PULSO_CORRIDA * PULSOS_CORRIDA + 2.2 : 1.8);
      if (elegido === 'boca') escurreHasta.current = segundos.current + 5 + 8 * cant;
      const sitio = MANCHA_DE[elegido];
      if (sitio && cant >= 0.2) {
        // se suman: otra vez en el mismo sitio, más grande; en otro, una mancha nueva
        const fuerza = (0.6 + intRef.current / 100) * cant;
        const ya = manchas.current.find((m) => m.donde === sitio);
        manchas.current = ya
          ? manchas.current.map((m) => (m === ya ? { ...m, fuerza: Math.min(1.6, m.fuerza + fuerza * 0.45) } : m))
          : [...manchas.current, { donde: sitio, fuerza: Math.max(0.5, fuerza) }];
      }
    }
    setT(Math.max(10, REARME - rearmeMenos(vez)));
    pausaHasta.current = segundos.current + pausaDe(vez);
    setEspasmo(true);
    setDonde(null);
    setPregunta(false);
    preguntoRef.current = false;
    // si ya sabe y no se ha calmado, no termina como enamorado
    const sabe = rastroRef.current === 've' || rastroRef.current === 'noCree';
    fijar((l) => (sabe ? lineaSabe('termina', Math.random).replace(/\{n\}/g, nombreEl) : otraDe(DONDE_VIENE[elegido].lineas, l)), 3);
    navigator.vibrate?.([40, 50, 40, 50, 80]);
    luego(() => setEspasmo(false), 1400);
    // la primera vez, lo que pasa en esta escena y en ninguna otra
    const g = guionRef.current;
    if (g && vez === 1 && !sabe) luego(() => fijar((l) => conNombres(otraDe(g.climax, l)), 4), 2800);
    // de la segunda en adelante: cuánto le salió y cómo quedó
    if (vez >= 2 && !sabe) luego(() => fijar((l) => otraDe(VECES_EL[indiceVeces(vez)], l), 3), 2800);
    if (pausaDe(vez) >= 5 && !sabe) luego(() => fijar((l) => otraDe(PAUSA_EL, l), 3), 5600);
    // se vino adentro encima de lo del otro: lo piensas
    if (elegido === 'adentro' && embarraRef.current) luego(() => pensar('adentro'), 1800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  // Te vienes tú: lo aprietas, tiemblas y sueltas; lo que sale moja y mancha. Cada vez más:
  // más sensible, más tiempo temblando y más que sueltas.
  useEffect(() => {
    if (tElla < TERMINA_EN) return;
    const vez = vecesEllaRef.current + 1;
    setVecesElla(vez);
    setFormaEscurre(Math.floor(Math.random() * FORMAS_DE_ESCURRIR));
    setTElla(rearmeElla(vez - 1));
    setEspasmoElla(true);
    sueltaHasta.current = segundos.current + Math.min(7, 3 + (vez - 1) * 1.2);
    tiemblaHasta.current = segundos.current + temblorDe(vez);
    pausaEllaHasta.current = segundos.current + pausaEllaDe(vez);
    fijar((l) => (vez === 1 ? climaxElla(Math.random, l) : otraDe(VECES_ELLA[indiceVeces(vez)], l)), 3.5);
    navigator.vibrate?.([60, 40, 60, 40, 120]);
    luego(() => setEspasmoElla(false), 2200 + (vez - 1) * 300);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tElla]);

  /* ---------- {n} te llama a la mitad ---------- */
  const conNombres = (x: string) => x.replace(/\{n\}/g, nombreEl).replace(/\{p\}/g, otro.nombre);
  const cerrarLlamada = (r: LlamadaActo, linea: string, dice = '') => {
    llamadaFin.current = r;
    fijar(conNombres(linea), 4);
    const ll = llRef.current;
    // si colgó él, se lee un rato lo último que dijo; si no, se quita
    setLlamada(dice && ll ? { ...ll, fase: 'colgo', desde: segundos.current, dice } : null);
  };
  useEffect(() => {
    if (sonaraEn < 0) return;
    const id = window.setInterval(() => {
      if (fin.current) return;
      const ll = llRef.current;
      const ya = segundos.current;
      if (!ll) {
        if (llamadaFin.current || ya < sonaraEn || tope.current < 25 || entroRef.current) return;
        const f = faseRef.current;
        // en la mamada o mientras paras, espera
        if (f !== 'sube' && f !== 'frente') return;
        setLlamada({ fase: 'suena', desde: ya, voz: 20, tapada: false, quietoHasta: -1, oyo: 0, preguntas: 0, dice: '', contesto: false, vecesElla: vecesEllaRef.current });
        setLinea((l) => conNombres(otraDe(LLAMADA_ACTO.suena, l)));
        navigator.vibrate?.([300, 200, 300]);
        return;
      }
      if (ll.fase === 'colgo') {
        if (ya - ll.desde > 2.8) setLlamada(null);
        return;
      }
      if (ll.fase === 'suena') {
        if (ya - ll.desde >= SUENA) cerrarLlamada({ contesto: false, oyo: 0, colgo: null }, LLAMADA_ACTO.dejaste);
        return;
      }
      // Hablando: si Daniel entra al cuarto, la llamada ya no importa.
      if (entroRef.current) {
        cerrarLlamada({ contesto: true, oyo: ll.oyo, colgo: 'el' }, LLAMADA_ACTO.cuelga);
        return;
      }
      // Te viniste con él en la línea: no hay forma de callarlo.
      if (vecesEllaRef.current > ll.vecesElla) {
        cerrarLlamada({ contesto: true, oyo: ll.oyo + 2, colgo: 'el' }, LLAMADA_ACTO.teVienes);
        return;
      }
      const quieto = ya < ll.quietoHasta;
      let voz = Math.max(0, Math.min(100, ll.voz + subeVoz({ acto: subeDe(actoRef.current), ritmo: ritmoRef.current, intensidad: intRef.current, tapada: ll.tapada, quieto, aprieta: apretaRef.current }) * 0.1));
      let oyo = ll.oyo;
      let dice = ll.dice;
      let preguntas = ll.preguntas;
      if (voz >= 100) {
        // se te escapa: él lo oye
        oyo += 1;
        voz = 55;
        dice = otraDe(LLAMADA_ACTO.diceOye, dice);
        setLinea((l) => conNombres(otraDe(LLAMADA_ACTO.seEscapa, l)));
        navigator.vibrate?.([30, 30, 30]);
      } else if (!quieto && Math.random() < 0.012) {
        // el otro también juega: acelera a propósito para ver qué haces
        setRitmo('rapido');
        setIntensidad((x) => Math.min(100, x + 15));
        // después del cambio de ritmo, que no la tape la línea del ritmo nuevo
        window.setTimeout(() => setLinea((l) => conNombres(otraDe(LLAMADA_ACTO.travieso, l))), 80);
      }
      if (Math.floor((ya - ll.desde) / CADA_PREGUNTA) >= preguntas) {
        if (preguntas >= PREGUNTAS_LLAMADA) {
          cerrarLlamada({ contesto: true, oyo, colgo: 'el' }, LLAMADA_ACTO.cuelga, otraDe(LLAMADA_ACTO.diceAdios));
          return;
        }
        preguntas += 1;
        dice = otraDe(LLAMADA_ACTO.dicePregunta, dice);
        // le contestas un poco después
        window.setTimeout(() => {
          if (llRef.current?.fase === 'habla') setLinea((l) => otraDe(LLAMADA_ACTO.respondes, l));
        }, 1600);
      }
      setLlamada({ ...ll, voz, oyo, dice, preguntas });
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sonaraEn]);

  const contestarLlamada = () => {
    const ll = llRef.current;
    if (!ll || ll.fase !== 'suena') return;
    setLlamada({ ...ll, fase: 'habla', desde: segundos.current, contesto: true, voz: 30, preguntas: 1, dice: otraDe(LLAMADA_ACTO.dicePregunta), vecesElla: vecesEllaRef.current });
    setLinea((l) => conNombres(otraDe(LLAMADA_ACTO.contestas, l)));
    navigator.vibrate?.(20);
  };
  const dejarSonar = () => {
    if (llRef.current?.fase === 'suena') cerrarLlamada({ contesto: false, oyo: 0, colgo: null }, LLAMADA_ACTO.dejaste);
  };
  const taparBoca = () => {
    const ll = llRef.current;
    if (!ll || ll.fase !== 'habla') return;
    setLlamada({ ...ll, tapada: !ll.tapada });
    if (!ll.tapada) setLinea(LLAMADA_ACTO.tapada);
  };
  /** Le pides que se quede quieto: a veces te hace caso y a veces no. */
  const pedirQuieto = () => {
    const ll = llRef.current;
    if (!ll || ll.fase !== 'habla') return;
    if (Math.random() < 0.55) {
      setLlamada({ ...ll, quietoHasta: segundos.current + 6 });
      setRitmo('lento');
      window.setTimeout(() => setLinea((l) => conNombres(otraDe(LLAMADA_ACTO.quietoOtro, l))), 80);
    } else {
      setRitmo('rapido');
      window.setTimeout(() => setLinea(conNombres(LLAMADA_ACTO.noSeQueda)), 80);
    }
  };
  const colgarLlamada = () => {
    const ll = llRef.current;
    if (ll?.fase === 'habla') cerrarLlamada({ contesto: true, oyo: ll.oyo, colgo: 'ella' }, LLAMADA_ACTO.cuelgas);
  };

  /** Él entra al cuarto: los ve y reacciona, pero el acto sigue hasta que tú lo pares. */
  const entrar = () => {
    if (fin.current || entroRef.current || faseRef.current === 'parando') return;
    entroRef.current = true;
    // «Aquí mismo» con él presente: ya estaba en el cuarto, no entra por la puerta.
    puertaEntro.current = plan.publico ? null : (puertaEl ?? null);
    setReaccion(elegirReaccion(etapa));
    setDesdeEntro(0);
    navigator.vibrate?.([30, 60, 30]);
  };

  // Ahí mismo con él en el cuarto, o él ya en la puerta: los ve enseguida.
  useEffect(() => {
    if (!(plan.entra && (plan.publico || plan.ya))) return;
    const id = window.setTimeout(entrar, 1800);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.entra, plan.publico, plan.ya]);

  const soltarBoton = () => {
    apretaRef.current = false;
    setAprieta(false);
  };
  const apretarBoton = () => {
    apretaRef.current = true;
    setAprieta(true);
    navigator.vibrate?.(10);
  };

  // Él entra desde afuera: le abriste la puerta o llegó con el cerrajero.
  const entraAntes = useRef(entra);
  useEffect(() => {
    if (entra === entraAntes.current) return;
    entraAntes.current = entra;
    if (conEl) return;
    entrar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entra, conEl]);

  /** Tú decides cuándo termina. */
  const acabar = () => terminar(reaccion ? 'visto' : 'completo', 0);


  /** Decides parar (con él adentro o no): lo escondes. */
  const parar = () => {
    ir('parando');
    terminar(reaccion ? 'visto' : 'parado', 2900);
  };

  /** Le respondes cuando ve el rastro del otro. */
  const responder = (r: RespuestaResiduo) => {
    resp.current = { ...resp.current, respuestas: [...resp.current.respuestas, r] };
    const n = (x: string) => x.replace(/\{n\}/g, nombreEl);
    if (r === 'mentir') {
      // primero eliges la excusa
      resp.current = { ...resp.current, respuestas: resp.current.respuestas.slice(0, -1) };
      setExcusas(true);
      return;
    }
    setAbierto(null);
    if (r === 'gaslight') {
      setIntensidad((x) => Math.min(100, x + 25));
      setRitmo('rapido');
      setLinea(n(LINEAS_RESIDUO.gaslight));
      setGlobo(false);
      setPanelResiduo(false);
      setRastroCara('cree');
      window.setTimeout(() => pensar('cree'), 2400);
    } else if (r === 'detener') {
      setRastroCara('noCree');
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

  /**
   * Le dices una excusa. Se la cree según la excusa, lo blanca que ya la trae, si se la estás
   * dejando meter (te está tocando ahí) y lo celoso que anda.
   */
  const elegirExcusa = (id: IdExcusa) => {
    const ex = EXCUSAS_RESIDUO[id];
    const ok = creeExcusa(ex.cree, mancha.current, etapa, embarraRef.current);
    resp.current = { ...resp.current, respuestas: [...resp.current.respuestas, 'mentir'], mentiraOk: ok };
    setExcusas(false);
    if (ok) setAbierto(null);
    setLinea(ex[ok ? 'bien' : 'mal'].replace(/\{n\}/g, nombreEl));
    setRastroCara(ok ? 'cree' : 'noCree');
    if (ok) {
      // se calma y sigue, más duro
      setGlobo(false);
      setPanelResiduo(false);
      setRitmo('rapido');
      setIntensidad((x) => Math.min(100, x + 20));
      window.setTimeout(() => pensar('cree'), 2400);
    }
    navigator.vibrate?.(ok ? 20 : [30, 40, 30]);
  };

  /** Lo que piensas de él: aparece un rato en lugar de la línea. */
  const pensar = (clave: MomentoPensamiento) => {
    if (!residuo || fin.current) return;
    const crudo = pensamientoDe(clave, Math.random, ultimoPens.current);
    ultimoPens.current = crudo;
    setPensamiento(crudo.replace(/\{n\}/g, nombreEl).replace(/\{p\}/g, residuo.nombre));
    pensarHasta.current = segundos.current + 5.5;
  };

  /** Eliges un acto; si tocas el que ya está, lo paras (vuelves a solo acercarte). */
  const elegirActo = (a: ActoMomento) => {
    const sigue = acto === a && a !== 'cerca' ? 'cerca' : a;
    setActo(sigue);
    setEnActo(0);
    navigator.vibrate?.(15);
  };
  const puedeActo = fase === 'sube' || fase === 'pasos' || fase === 'frente';
  // En una escena propia, sus posturas van primero en la lista.
  const actos: [ActoMomento, string, string][] = guion
    ? [...ACTOS_MOMENTO.slice(0, 4), ...guion.posturas.map((p): [ActoMomento, string, string] => [p.id, p.icono, p.nombre]), ...ACTOS_MOMENTO.slice(4)]
    : ACTOS_MOMENTO;

  /** Se arrodilla: entra el minijuego. */
  const empezarMamada = () => {
    if (faseRef.current !== 'sube') return;
    setMm(null);
    ir('mamada');
    navigator.vibrate?.(30);
  };

  // Se viene en su boca: le escurre blanco por la barbilla un rato.
  const faseMm = mm?.fase;
  useEffect(() => {
    if (faseMm !== 'corrida') return;
    escurreHasta.current = segundos.current + 12;
    setLinea(lineaEnLaBoca(Math.random));
  }, [faseMm]);

  /** El minijuego terminó: cuenta en el resultado y el momento sigue. */
  const alMamada = (r: ResultadoM) => {
    mamadaHecha.current = r;
    window.setTimeout(() => ir('sube'), 3200);
  };

  // Lo que hace él cuando los ve: la reacción avanza por sus frases y caras.
  const r = reaccion ? REACCIONES[reaccion] : null;
  const entro = desdeEntro >= 0;
  const pasoReaccion = r ? Math.min(r.frases.length - 1, Math.floor(Math.max(0, desdeEntro) / 4.5)) : 0;
  const seFue = reaccion === 'seVa' && desdeEntro > 6;

  // Dónde está todo: en el cuarto, donde estaba ella. La cámara es la del paseo y no se mueve.
  const esc = esconditeDe(escena);
  const escX = Math.round(ancho * esc.x);
  const elVisible = entro && !seFue;
  const mamando = fase === 'mamada';
  // Ya se vino y pasó la corrida: ella traga y respira.
  const pasoElFinal = !!mm && mm.orgasmos > 0 && mm.fase === 'activo';
  // Él (Daniel) entra por la puerta del cuarto, camina hasta donde los ve y ahí se queda; siempre
  // dentro de lo que se ve (en pantallas anchas la cámara está cerca y se quedaba en la orilla).
  const camVista = camara?.current ?? null;
  const visIzq = camVista ? camVista.x : 0;
  const visDer = camVista ? camVista.x + ((typeof window === 'undefined' ? ancho : window.innerWidth) - camVista.izq) / camVista.escala : ancho;
  const orilla = 34 + (camVista ? 30 / camVista.escala : 0);
  // Si la puerta queda fuera de cuadro, aparece por la orilla de ese lado (viene de ahí).
  const xPuerta = puertaEntro.current == null ? null : Math.max(visIzq - 30, Math.min(visDer + 30, puertaEntro.current));
  const aLaDerecha = xPuerta != null ? xPuerta > centro : camVista ? visDer - centro >= centro - visIzq : centro <= ancho / 2;
  const xMira = aLaDerecha
    ? Math.max(centro + 95, Math.min(centro + 190, visDer - orilla, xPuerta ?? Infinity))
    : Math.min(centro - 95, Math.max(centro - 176, visIzq + orilla, xPuerta ?? -Infinity));
  // Entrando: de la puerta a donde mira. Si se va: de regreso a la puerta.
  const llega = xPuerta == null ? 1 : Math.min(1, Math.max(0, desdeEntro / ENTRAR_SEG));
  const regresa = reaccion === 'seVa' ? Math.min(1, Math.max(0, (desdeEntro - 3) / 2.4)) : 0;
  const lejos = xPuerta ?? (aLaDerecha ? visDer + 60 : visIzq - 60);
  const xDaniel = xPuerta == null ? xMira + (lejos - xMira) * regresa : xPuerta + (xMira - xPuerta) * llega + (xPuerta - xMira) * regresa;
  const caminando = (xPuerta != null && llega < 1) || (regresa > 0 && regresa < 1);
  const puertaX = xDaniel - 40;
  // lo que ya pasó no se deshace: la ropa y el cuerpo siguen lo más alto que llegó
  const tt = Math.max(t, tope.current);

  const separados = fase === 'parando';
  // Suda más con la intensidad, y más con cada vez que se vienen.
  const sudor = Math.min(14, Math.max(0, Math.floor(((t - 45) / 8 + intensidad / 25) * (0.5 + intensidad / 100)) + veces + vecesElla));
  // Te tiembla el cuerpo un rato después de venirte; de la tercera en adelante ya no se te quita.
  const tiembla = !separados && !mamando && (segundos.current < tiemblaHasta.current || vecesElla >= 3);
  // Él, recién venido, necesita un momento.
  const enPausa = segundos.current < pausaHasta.current && veces >= 2;
  // Hablando por teléfono con él adentro: te aguantas.
  const alTelefono = llamada?.fase === 'habla';
  // La postura que elegiste (perrito, misionero, encima…), salvo cuando él entra o ella se aparta.
  const postura = !separados && fase !== 'decide' && !mamando ? defDe(acto) : null;
  const depie = !separados && fase !== 'decide' && !mamando && acto === 'depie';
  // El empuje: va y viene con el ritmo y la intensidad.
  const faseEmpuje = enActo * EMPUJE[ritmo] * (0.7 + intensidad / 170);
  const d = separados ? 0 : acto === 'cerca' ? 60 : acto === 'abrazo' ? 40 : acto === 'beso' ? 34 : 28;
  // Dónde se pararían; si hay penetración o mamada, `encajar` los acomoda para que embonen.
  const ellaX0 = mamando ? centro - SEPARACION / 2 : separados ? centro - 34 : postura ? centro + postura.xElla : centro - d / 2;
  const otroX0 = mamando ? centro + SEPARACION / 2 : separados ? lerp(centro + 34, escX, desde / 0.9) : postura ? centro + postura.xEl : centro + d / 2;
  const otroOculto = separados && desde > 0.9;

  const fase4 = tt < 20 ? 0 : tt < 45 ? 1 : tt < 75 ? 2 : 3;
  const pjElla = ELLA_3D;
  const pjEl = hombre3D(otro.look);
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
      : entro && desdeEntro < 1.2
      ? 'sorpresaella'
      : fase === 'parando'
        ? desde > 1.2
          ? 'dulce'
          : 'nervios'
        : entro && desdeEntro < 2.8
          ? 'burla'
          : alTelefono
            ? 'aguanta'
          : tiembla && !espasmoElla
            ? 'tiemblo'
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
      : fase === 'parando' || (entro && desdeEntro < 3)
      ? 'miedo'
      : entro && !seFue
        ? 'avergonzado'
        : rastroCara === 've'
          ? segundos.current - vioEn.current < 3.5 ? CARA_CONFUSION : CARA_VE_RASTRO[Math.max(0, Math.min(5, etapa))]
          : rastroCara === 'noCree'
            ? CARA_NO_CREE[Math.max(0, Math.min(5, etapa))]
        : enPausa
          ? 'bocaoel'
        : alTelefono
          ? 'deseootro'
        : acto === 'cerca'
          ? 'nervioso'
          : acto === 'abrazo' || acto === 'beso'
            ? 'embobado'
            : 'rendido';
  const poseElla = mamando
    ? poseEllaM
    : separados
    ? COMO_SI_NADA
    : postura
      ? postura.ella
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
    : postura
      ? postura.el
      : acto === 'cerca'
        ? CHICO_PARADO
        : acto === 'abrazo'
          ? ABRAZO_EL
          : acto === 'beso'
            ? BESO_EL
            : Math.floor(enActo / 5) % 2 === 0
              ? DETRAS_EL
              : ENCIMA_EL;
  // La sacó para mirársela: agacha la cabeza.
  const seLaMira = segundos.current < mirarHasta.current;

  const caraEl =
    entro && r
      ? desdeEntro < 1 ? (etapa >= 2 ? 'receloso' : 'curioso') : r.caras[Math.min(r.caras.length - 1, pasoReaccion)]
      : desde > 1.6 ? 'sospechosoleve' : 'extrañado';

  const mecer = separados || mamando || fase === 'decide' ? 0 : MECER[ritmo] * [1.25, 1.1, 1, 0.9][fase4];
  const corazones = separados || mamando || fase === 'decide' ? 0 : [0, 3, 6, 9][fase4];
  const bpm = Math.round(76 + t * 0.7 + (ritmo === 'rapido' ? 10 : ritmo === 'lento' ? -4 : 0));
  const colorTermo = t < 35 ? '#86c8ea' : t < 70 ? '#e88fb0' : '#e0457b';

  // Cuánta ropa queda y qué se lee: sube con el termómetro y cambia con el ritmo.
  // ...y lo que pide el acto: para el beso ya sin top, de pie o de perrito sin nada.
  const tramoActo = acto === 'depie' || !!defDe(acto) ? 3 : acto === 'beso' ? 1 : 0;
  const tramo = Math.max(fase4, tramoActo) as Tramo;
  const ropa = ropaDe(tramo);
  const ropaLen: Ropa | null = lenceria ? { tipo: 'bikini', vestido: lenceria.color, sombra: lenceria.encaje, short: lenceria.color, zapatos: ROPA_BIKINI.zapatos } : null;
  const ropaElla = ropa === 'bikini' ? (ropaLen ?? ROPA_BIKINI) : ropa === 'topFuera' ? (ropaLen ? { ...ropaLen, vestido: PIEL, sombra: PIEL_SOMBRA } : ROPA_TOP_FUERA) : ROPA_DESNUDA;
  // A él se le va levantando con el termómetro; sin ropa se le ve.
  const desnudoEl = ropa !== 'bikini' || mamando;
  const ereccion = mamando ? 1 : Math.min(1, 0.3 + tt / 90);
  // El rastro del otro se le ve desde que se desnuda; a los pocos segundos él mira hacia abajo.
  const conRastro = conEl && !!residuo && desnudoEl;
  // A él solo se le pega si se la mete; lo que ya trae se le queda aunque la saque.
  const residuoBr = conRastro ? mancha.current : 0;
  // Él recoge el top del suelo cuando entra.
  const topX = entro ? puertaX + 62 : centro + 92;
  const corrida = veces > 0 || (mamando && (mm?.fase === 'corrida' || pasoElFinal));
  // Lo que chorrea: desde que entra en una postura (o de pie) hasta que él entra o ella se aparta; si ya se vino adentro, blanco.
  const chorrea = (!!postura || depie) && (enActo >= 4 || leche > 0);
  // El charco solo crece cuando de verdad le caen gotas al piso (lo avisa el escurrido, más abajo).
  const charco = chorrea ? Math.min(26, Math.max(leche * 8, (enActo - 9) * 1.4)) : 0;
  let caeEscurre: number | null = null;

  // --- 3D: se traduce todo lo de arriba a cuerpos, ropa y cámara ---
  // De pie se miran; cuando él entra o ella se aparta, ella gira hacia la puerta.
  // En las posturas de espaldas (perrito, agachada, al revés) le da la espalda.
  // En la mamada los dos van de perfil: así su boca y la verga de él quedan en la misma línea.
  const ellaGira = mamando ? 88 : postura ? (postura.deEspaldas ? GIRO + 180 : GIRO) : fase === 'parando' ? -GIRO : GIRO;
  // él la sigue mirando aunque ella se voltee
  const otroGira = postura ? -GIRO : -ellaGira;
  // De perrito se apoya en el piso (el apoyo la inclina sola hasta que las manos tocan el suelo).
  // Arrodillada (mamada) va derecha: con apoyo se tumbaba en el piso.
  const apoyoElla = mamando ? 0 : postura ? postura.apoyo * Math.min(1, Math.max(0, enActo / 1.2)) : 0;
  const poseElla3D = { ...poseDeElla(poseElla), apoyo: apoyoElla };
  // Hay penetración en las posturas y de pie, ya sin ropa.
  const penetra = (!!postura || depie) && desnudoEl;
  // Dónde puede venirse ahorita (adentro si se la está metiendo; en la espalda si estás de espaldas).
  const opsDonde = opcionesDonde(!!postura || depie, !!postura?.deEspaldas);
  embarraRef.current = conRastro && penetra && fase !== 'parando';
  // Se le levanta con la excitación; después de terminar afuera baja un poco (adentro se queda).
  const poseOtroBase3D = poseDeEl({ ...poseOtro, cab: seLaMira ? (poseOtro.cab ?? 0) + 24 : poseOtro.cab, ereccion: penetra ? 1 : espasmo && !mamando ? 0.55 : ereccion });

  // Que embonen: la verga de él llega a la entrada de ella (o a su boca) con lo hondo que pide el vaivén.
  const mamaBoca = mamando && !pasoElFinal;
  const [hMin, hMax] = mamando ? HONDO_MAMADA[profM] : postura?.hondo ?? HONDO_DEPIE;
  // él viniéndose afuera: palpita y echa los chorros; luego le escurre mientras la tiene afuera
  const desdeCorrida = segundos.current - corridaDesde.current;
  const durCorrida = PULSO_CORRIDA * PULSOS_CORRIDA;
  // si se la vuelve a meter, ya no se ve lo que escurre
  const sigueAfuera = !penetra || segundos.current < fueraHasta.current;
  const corridaVista: { corrida?: number; corridaT?: number; escurre?: number } = !desnudoEl
    ? {}
    : desdeCorrida >= 0 && desdeCorrida < durCorrida
      ? { corrida: 1, corridaT: desdeCorrida }
      : desdeCorrida >= durCorrida && desdeCorrida < durCorrida + 6 && sigueAfuera
        ? { escurre: Math.min(1, (desdeCorrida - durCorrida) / 1.5) }
        : {};
  const hondo = mamando ? (mm?.fase === 'corrida' ? hMax : hMin + (hMax - hMin) * env) : seLaMira || segundos.current < fueraHasta.current ? -0.45 : espasmo ? hMax : hondoDe([hMin, hMax], faseEmpuje, intensidad);
  // sobre un mueble: ella queda a la altura del mueble
  const subeBase = mamando ? subeM : -(propiaDe(acto)?.alto ?? 0);
  const enc = penetra || mamaBoca
    ? encajar({
        ella: { pj: pjElla, n: poseElla3D, giro: ellaGira, escala: SE },
        el: { pj: pjEl, n: poseOtroBase3D, giro: otroGira, escala: SC },
        elev: ELEV,
        ellaX: ellaX0,
        ellaSube: subeBase,
        otroX: otroX0,
        hacia: mamando ? 'boca' : 'entrada',
        hondo,
        mueve: postura?.mueve ?? 'el',
        reparto: mamando ? 0.6 : postura?.reparto ?? 0.5,
        piso: PISO,
      })
    : null;
  // Mientras se arrodilla se va acomodando poco a poco.
  const kEnc = mamando ? bajaK : 1;
  const ellaX = enc ? lerp(ellaX0, enc.ellaX, kEnc) : ellaX0;
  const otroX = enc ? lerp(otroX0, enc.otroX, kEnc) : otroX0;
  const ellaSube = enc ? lerp(subeBase, enc.ellaSube, kEnc) : subeBase;
  const poseOtro3D = enc ? { ...poseOtroBase3D, pene: lerp(poseOtroBase3D.pene, enc.pene, kEnc) } : poseOtroBase3D;
  // Por rayos X: la verga entera (lo que entró queda dentro de ella) y la entrada.
  const verga = penetra && enc
    ? (() => {
        const k = contacto3D(pjEl, poseOtro3D, otroGira, ELEV);
        return { raiz: aEscena(k.raiz, otroX, SC, 0, PISO), punta: aEscena(k.punta, otroX, SC, 0, PISO), entrada: enc.punto };
      })()
    : null;
  // La boca de ella: por ahí le escurre cuando él se viene en la mamada.
  const kElla = contacto3D(pjElla, poseElla3D, ellaGira, ELEV);
  const boca = aEscena(kElla.boca, ellaX, SE, ellaSube, PISO);
  // Por donde sale lo tuyo cuando te vienes (con él adentro, alrededor de su verga).
  const entradaElla: [number, number] = verga ? [verga.entrada[0], verga.entrada[1]] : aEscena(kElla.entrada, ellaX, SE, ellaSube, PISO);
  // La cámara de cerca: sobre la entrada cuando la tiene adentro, sobre la boca en la mamada y, mientras
  // tanto, sobre los dos. Al separarse se aleja.
  if (foco) {
    foco.current = !cerca || separados
      ? null
      : penetra || depie
        ? { x: entradaElla[0], y: entradaElla[1] - 16, k: depie && !postura ? 1.45 : 1.75 }
        : mamando
          ? { x: (boca[0] + otroX) / 2, y: boca[1] + 6, k: 1.6 }
          : { x: (ellaX + otroX) / 2, y: PISO - 118, k: 1.3 };
  }
  const sueltas = segundos.current < sueltaHasta.current;
  // La cabeza de él (para su burbuja).
  const bocaOtro = aEscena(contacto3D(pjEl, poseOtro3D, otroGira, ELEV).boca, otroX, SC, 0, PISO);
  const escurreBoca = (mamando && (mm?.fase === 'corrida' || pasoElFinal)) || segundos.current < escurreHasta.current;
  // Con penetración o en la mamada se dibuja él primero y ella encima: lo que entró queda tapado.
  const enfrente = mamando || penetra;
  // Las manos de él encima de ella (en su cadera, sus piernas o su cabeza).
  const brazosEl = mamando || (postura ? postura.brazosEncima : depie);
  // Lo que gotea sale de su entrada.
  const goteo: [number, number] = verga ? verga.entrada : [ellaX + 22, PISO - 150];
  const ropaElla3D = ropaDeElla(ropaElla, ELLA_3D.c.piel);
  const encaje3D = lenceria && ropa !== 'desnuda' ? { color: lenceria.encaje, mancha: lenceria.mancha } : undefined;
  // El otro con su propia ropa (la de su `look`); Daniel, el que entra, con la suya.
  const ropaEl3D = desnudoEl ? null : { arriba: otro.look.ropa, abajo: otro.look.pantalon, zapatos: ROPA_EL.zapatos };
  const pjDaniel = hombre3D(LOOK_EL);
  const ropaDaniel = { arriba: LOOK_EL.ropa, abajo: LOOK_EL.pantalon, zapatos: ROPA_EL.zapatos };
  // Mojada y despeinada: la cara 3D lo cuenta con el sudor y el brillo.
  const gestoElla = g(espasmoElla ? 'orgasmo' : caraElla);
  const gestoEllaFinal: Gesto = t >= 78 - intensidad * 0.4 ? { ...gestoElla, extras: [...gestoElla.extras, 'sudor', 'brillo'] as Gesto['extras'] } : gestoElla;

  // Lo que le escurre de la boca por la barbilla: saliva mientras se la mama y leche cuando él se vino.
  const liquidoBoca = (mamaBoca && hondo > 0.02 && bajaK > 0.9) || escurreBoca
    ? (() => {
        // en las medidas de su cuerpo (el mismo líquido que le escurre abajo), colgado de su boca
        const dB = Math.sign(otroX - ellaX) || 1, tipo = escurreBoca ? 'leche' as const : 'agua' as const;
        const base = { tipo, t: segundos.current, piso: (PISO - boca[1]) / SE, avance: 1 };
        const baja = (dx: number, largo: number): [number, number][] => [[-dB * (0.6 + dx), 2.5], [-dB * (2 + dx), 2.5 + largo * 0.4], [-dB * (4.2 + dx), 2.5 + largo * 0.8], [-dB * (4.8 + dx), 2.5 + largo]];
        let svg = escurrePorCamino(baja(0, 14), { ...base, grueso: escurreBoca ? 2.6 : 1.9, semilla: formaEscurre + 1, ritmo: escurreBoca ? 2.1 : 2.9, gota: escurreBoca ? 2 : 1.4, cuelga: escurreBoca ? 7 : 2.5 });
        if (escurreBoca) svg += escurrePorCamino(baja(2.6, 9), { ...base, grueso: 1.9, semilla: formaEscurre + 5, ritmo: 0, gota: 1.5, cuelga: 3 });
        return <g pointerEvents="none" transform={`translate(${boca[0].toFixed(1)} ${boca[1].toFixed(1)}) scale(${SE})`} dangerouslySetInnerHTML={{ __html: svg }} />;
      })()
    : null;

  // Su parte íntima en el acto: se hincha y se moja con la excitación, se abre alrededor de él,
  // los labios se meten y salen con cada embestida y aprieta cuando se viene.
  const adentro = penetra && !mamando && hondo > 0;
  abiertaRef.current += ((adentro ? 1 : 0) - abiertaRef.current) * (adentro ? 0.35 : 0.03);
  if (abiertaRef.current < 0.02) abiertaRef.current = 0;
  const excitaElla = Math.min(1, Math.max(0, tt / 85 + (enActo > 0 ? 0.15 : 0)));
  const intimoElla: IntimoElla = {
    excita: excitaElla,
    moja: Math.min(1, excitaElla * 0.6 + enActo / 25),
    dentro: abiertaRef.current,
    tira: adentro && hMax > hMin ? 1 - 2 * Math.min(1, Math.max(0, (hondo - hMin) / (hMax - hMin))) : 0,
    late: espasmoElla ? 0.5 + 0.5 * Math.sin(segundos.current * 16) : 0,
    // la leche que trae adentro: la que él le acaba de dejar, o la del otro si llegó sin bañarse
    leche: Math.min(1, leche * 0.6 + (residuo ? 0.45 : 0)),
  };

  // Jadea (el pecho sube y baja rápido) cuando el acto ya va en serio y la intensidad es alta.
  const jadea = !separados && fase !== 'decide' && t >= 30 && intensidad >= 45;
  // Ella, con sus manchas si ya terminó él (se van sumando); temblando después de venirse.
  const ellaSvg = (
    <g className={tiembla ? styles.tiembla : undefined}>
    <g transform={poner(ellaX, 1, SE, ellaSube)}>
      <g
        className={jadea ? styles.jadea : undefined}
        style={jadea ? { animationDuration: `${(1.25 - intensidad / 125).toFixed(2)}s` } : undefined}
        dangerouslySetInnerHTML={{
          __html: dibujarCuerpo3D(pjElla, poseElla3D, { gesto: gestoEllaFinal, uid: `e${uid.current}`, giro: ellaGira, elev: ELEV, ropaElla: ropaElla3D, encaje: encaje3D, intimo: intimoElla }),
        }}
      />
      {chorrea && (() => {
        // Lo que le escurre: corre por su pierna y cae en gotas (una de 20 formas, cambia cada vez que alguien se viene).
        const q = articulaciones3D(pjElla, poseElla3D, ellaGira, ELEV);
        const e = escurreDeElla({
          entrada: kElla.entrada,
          piernas: [{ cadera: q.caderaI, rodilla: q.rodillaI, tobillo: q.tobilloI }, { cadera: q.caderaD, rodilla: q.rodillaD, tobillo: q.tobilloD }],
          piso: 437 - ellaSube / SE,
          tipo: leche > 0 ? 'leche' : 'agua',
          avance: leche > 0 ? 1 : Math.min(1, Math.max(0, (enActo - 4) / 5)),
          t: enActo,
          forma: formaEscurre,
        });
        caeEscurre = e.cae;
        return <g pointerEvents="none" dangerouslySetInnerHTML={{ __html: e.svg }} />;
      })()}
      {manchas.current.length > 0 &&
        (() => {
          const q = articulaciones3D(pjElla, poseElla3D, ellaGira, ELEV);
          // y le gotea de donde le cayó, siga en la postura que siga
          const punto = (d: DondeManchas): [number, number] => (d === 'cara' ? q.cabeza : d === 'pecho' ? q.pecho : q.pelvis);
          return (
            <>
              <g dangerouslySetInnerHTML={{ __html: manchas.current.map((m) => manchasSvg(q, m.donde, 1, m.fuerza)).join('') }} />
              {manchas.current.map((m, j) => {
                const [px, py] = punto(m.donde);
                return [0, 1].map((i) => (
                  <g key={`gm${j}${i}`} transform={`translate(${(px - 3 + i * 7).toFixed(1)} ${(py + 8).toFixed(1)})`} pointerEvents="none">
                    <ellipse rx="3.2" ry="5" fill="#fff" opacity="0.9" className={styles.sudor} style={{ animationDelay: `${(i + j) * 0.55}s` }} />
                  </g>
                ));
              })}
            </>
          );
        })()}
    </g>
    </g>
  );

  // Cuando ya la trae blanca, la saca, se la mira y lo ve: sale el globo con el otro y tus respuestas.
  const loNota = conRastro && mancha.current >= SE_NOTA;
  useEffect(() => {
    if (!loNota || vio) return;
    setVio(true);
    setGlobo(true);
    setPanelResiduo(true);
    setRastroCara('ve');
    setAbierto('rastro');
    mirarHasta.current = segundos.current + 3.2;
    vioEn.current = segundos.current;
    resp.current = { ...resp.current, visto: true };
    setLinea(LINEAS_RESIDUO.ve.replace(/\{n\}/g, nombreEl));
    navigator.vibrate?.([20, 40, 20]);
  }, [loNota, vio, nombreEl]);

  // Mientras se la mete con lo del otro adentro, a ratos piensas en él.
  const pensando = conRastro && penetra;
  useEffect(() => {
    if (!pensando) return;
    const toca = () => {
      if (mancha.current < 0.06 || faseRef.current === 'parando') return;
      const r = resp.current;
      pensar(r.mentiraOk || r.respuestas.includes('gaslight') ? 'cree' : r.visto ? 'lovio' : 'mancha');
    };
    const primero = window.setTimeout(toca, 4200);
    const id = window.setInterval(toca, 10500);
    return () => {
      window.clearTimeout(primero);
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pensando]);

  // La frase cambia sola cada ~5 s mientras la escena sigue; al final se queda una.
  useEffect(() => {
    if (fase === 'pasos' || fase === 'decide' || fase === 'parando' || fase === 'frente' || fase === 'mamada') return;
    // Él ya sabe y no le has cerrado la boca: lo que dice va con lo que siente (primero no entiende,
    // luego tristeza o enojo). La línea de cuando lo ve se queda un rato.
    if (rastroCara === 've' || rastroCara === 'noCree') {
      let n = rastroCara === 've' ? 0 : 2;
      const humor = humorAlVer(etapa);
      const sig = (l: string) => lineaSabe(n++ < 1 ? 'confusion' : humor, Math.random, l).replace(/\{n\}/g, nombreEl);
      const id = window.setInterval(() => setLinea(sig), 5200);
      return () => window.clearInterval(id);
    }
    // En una postura: primero lo que pasa en ella y después se turna con las del tramo.
    let n = 0;
    const propia = propiaDe(acto);
    // en el teléfono con él, lo que se lee es la llamada: no se turna
    const otra = (l: string) => (llRef.current?.fase === 'habla' || llRef.current?.fase === 'suena' || segundos.current < fija.current ? l : propia && n++ % 2 === 0 ? conNombres(otraDe(propia.lineas, l)) : guion ? conNombres(otraDe(guion.frases[fase4], l)) : esPostura(acto) && n++ % 2 === 0 ? lineaDePostura(acto, Math.random, l) : lineaDe(tramo, ritmo, Math.random, l, escena));
    // recién calmado: se queda un rato lo que le dijiste
    if (!rastroCara) setLinea(otra);
    const id = window.setInterval(() => setLinea(otra), 5200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tramo, ritmo, fase, escena, acto, rastroCara, guion ? fase4 : 0]);

  // Lo que piensas tú se lee unos segundos en lugar de la línea.
  const piensa = pensamiento && segundos.current < pensarHasta.current ? pensamiento : null;
  // Cuando él entra se lee lo que hace un rato; después vuelve lo del acto, que no se detiene.
  const texto =
    entro && r && fase !== 'parando' && desdeEntro < 1.2
      ? `${nombreEl} abre la puerta.`
      : entro && r && fase !== 'parando' && desdeEntro < r.frases.length * 4.5
        ? r.frases[pasoReaccion].replace(/\{n\}/g, nombreEl)
        : fase === 'mamada'
      ? mm?.fase === 'corrida' || pasoElFinal ? linea : 'Te arrodillas frente a él.'
      : fase === 'pasos'
      ? 'Se oyen pasos…'
          : fase === 'parando'
            ? conEl
              ? linea
              : otroOculto
                ? `Lo escondes en ${esc.nombre}.`
                : 'Rápido…'
            : linea;

  // Dónde empieza el panel: el cuarto sube para que la pareja quede arriba de él.
  const panelRef = useRef<HTMLDivElement>(null);
  const tapaRef = useRef(onTapa);
  tapaRef.current = onTapa;
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const medir = () => tapaRef.current?.(el.getBoundingClientRect().top);
    medir();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir);
    ro?.observe(el);
    window.addEventListener('resize', medir);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', medir);
      tapaRef.current?.(null);
    };
  }, []);

  // Las burbujas: lo dicho sobre la cabeza de quien lo dice (de la cámara del cuarto a la ventana).
  const { narra, dichos } = partirLinea(texto, nombreEl);
  const cam = camara?.current ?? null;
  const aPantalla = (p: readonly [number, number]): [number, number] | null => (cam ? [cam.izq + (p[0] - cam.x) * cam.escala, cam.arriba + (p[1] - cam.y) * cam.escala] : null);
  // si habla Daniel desde la puerta, la burbuja va sobre él
  const hablaDaniel = !conEl && entro && !!r && fase !== 'parando' && desdeEntro >= 1.2 && desdeEntro < r.frases.length * 4.5;
  const cabezaEl = aPantalla(hablaDaniel ? [puertaX + 40, PISO - 214] : [bocaOtro[0], bocaOtro[1] - 22]);
  const cabezaElla = aPantalla([boca[0], boca[1] - 22]);
  const ambos = dichos.length > 1 || (!!piensa && dichos.length > 0);
  const izqEl = !!cabezaEl && !!cabezaElla && cabezaEl[0] < cabezaElla[0];
  const burbujas = (
    <>
      {dichos.map((d, i) => {
        const c = d.quien === 'el' ? cabezaEl : cabezaElla;
        if (!c) return null;
        const lado: -1 | 0 | 1 = !ambos ? 0 : (d.quien === 'el') === izqEl ? -1 : 1;
        return <Burbuja key={`${i}${d.texto}`} x={c[0]} y={c[1]} quien={d.quien} texto={d.texto} lado={lado} />;
      })}
      {piensa && cabezaElla && <Burbuja x={cabezaElla[0]} y={cabezaElla[1] - (dichos.some((d) => d.quien === 'ella') ? 70 : 0)} quien="ella" texto={piensa} piensa lado={ambos ? (izqEl ? 1 : -1) : 0} />}
    </>
  );

  const pareja = (
    <g aria-label={texto}>
        {/* la ropa tirada en el suelo */}
        {tt >= 20 && (
          <g transform={`translate(${topX} ${PISO - 5})`}>
            <path d="M-9 0 L-5 -6 M9 0 L5 -6" stroke={ROPA_BIKINI.vestido} strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <ellipse cx="-5.5" cy="0" rx="5" ry="3.4" fill={ROPA_BIKINI.vestido} />
            <ellipse cx="5.5" cy="0" rx="5" ry="3.4" fill={ROPA_BIKINI.vestido} />
          </g>
        )}
        {tt >= 45 && (
          <path d={`M${centro - 112} ${PISO - 3} l9 -4 l7 5 l-9 4 z`} fill={ROPA_BIKINI.short} opacity="0.9" />
        )}
        {elVisible && (
          <g className={styles.entra}>
            {/* Si se va, camina hacia la puerta y desaparece. */}
            <g transform={poner(xDaniel, 1, SC)}>
              <g
                dangerouslySetInnerHTML={{
                  __html: dibujarCuerpo3D(pjDaniel, poseDeEl(caminando ? { ...CHICO_PARADO, paso: Math.sin(desdeEntro * 9) } : reaccion && desdeEntro > ENTRAR_SEG ? POSE_REACCION[reaccion] : CHICO_PARADO), {
                    gesto: g(caraEl),
                    uid: `h${uid.current}`,
                    // los mira a ellos (y si se va, le da la espalda)
                    giro: (aLaDerecha ? -GIRO : GIRO) * (regresa > 0 ? -1 : 1),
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
        <g className={espasmo ? styles.espasmo : undefined}>
          <g className={mecer ? styles.mecer : undefined} style={{ transformOrigin: `${centro}px ${PISO}px`, animationDuration: `${mecer || 3}s` }}>
            {/* Sin penetración: ella y luego él. Con penetración y en la mamada al revés: él detrás, ella
                encima (lo que entró queda tapado) y al final solo los brazos de él, con las manos en ella. */}
            {!enfrente && ellaSvg}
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
                      ...corridaVista,
                    }),
                  }}
                />
              </g>
            </g>
            {enfrente && ellaSvg}
            {enfrente && brazosEl && (
              <g transform={poner(otroX, 1, SC)}>
                <g
                  dangerouslySetInnerHTML={{
                    __html: dibujarCuerpo3D(pjEl, poseOtro3D, { gesto: g(caraOtro), uid: `mb${uid.current}`, giro: otroGira, elev: ELEV, ropaEl: ropaEl3D, soloBrazos: true }),
                  }}
                />
              </g>
            )}
            {/* La mamada: lo que queda afuera de su boca se dibuja encima de su pelo, de sus labios a la raíz de él. */}
            {mamaBoca && enc && (() => {
              const kEl = contacto3D(pjEl, poseOtro3D, otroGira, ELEV);
              const rz = aEscena(kEl.raiz, otroX, SC, 0, PISO), dx = rz[0] - boca[0], dy = rz[1] - boca[1], lg = Math.hypot(dx, dy) || 1;
              const nx = (-dy / lg) * 4.5, ny = (dx / lg) * 4.5, ex = (dx / lg) * 2, ey = (dy / lg) * 2;
              const cuad = [[boca[0] + nx, boca[1] + ny], [rz[0] + ex + nx, rz[1] + ey + ny], [rz[0] + ex - nx, rz[1] + ey - ny], [boca[0] - nx, boca[1] - ny]].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
              return (
                <g pointerEvents="none">
                  <clipPath id={`cm${uid.current}`}><polygon points={cuad} /></clipPath>
                  <g clipPath={`url(#cm${uid.current})`}>
                    <g transform={poner(otroX, 1, SC)} dangerouslySetInnerHTML={{ __html: dibujarCuerpo3D(pjEl, poseOtro3D, { gesto: g(caraOtro), uid: `mv${uid.current}`, giro: otroGira, elev: ELEV, ropaEl: ropaEl3D }) }} />
                  </g>
                </g>
              );
            })()}
            {/* Lo que le escurre de la boca: saliva mientras se la mama, leche cuando él se vino. */}
            {liquidoBoca}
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
        {chorrea && caeEscurre !== null && charco > 0 && (() => {
          // el charco va justo donde caen las gotas; si no gotea, no hay charco
          const gx = aEscena([caeEscurre, 437], ellaX, SE, ellaSube, PISO)[0] - 2;
          return (
            <g pointerEvents="none">
              <g dangerouslySetInnerHTML={{ __html: charcoSvg(gx + 2, PISO - 2, charco, leche > 0 ? 'leche' : 'agua', 3) }} />
              {charco > 4 && [0, 1].map((i) => <g key={`o${i}`} className={styles.ondaCharco} style={{ animationDelay: `${0.4 + i * 0.55}s` }} dangerouslySetInnerHTML={{ __html: ondaSvg(gx + 1, PISO - 2, Math.min(charco * 0.6, 10)) }} />)}
            </g>
          );
        })()}
        {/* lo que sueltas tú al venirte: sale a chorros, moja el piso y a él, y la mancha se queda */}
        {(sueltas || vecesElla > 0) && (() => {
          const [fx, fy] = entradaElla;
          const charcoE = Math.min(60, 12 + vecesElla * 9);
          return (
            <g pointerEvents="none">
              {vecesElla > 0 && (
                <>
                  <g dangerouslySetInnerHTML={{ __html: charcoSvg(fx, PISO - 2, charcoE, 'agua', 7) }} />
                  {[-1, 1].map((sg) => (
                    <path key={sg} d={`M${(fx + sg * 4).toFixed(1)} ${(fy + 2).toFixed(1)} q${sg * 3} 8 ${sg} 18`} stroke="#d9eeff" strokeOpacity={Math.min(0.75, 0.3 + vecesElla * 0.15)} strokeWidth="1.6" fill="none" strokeLinecap="round" />
                  ))}
                </>
              )}
              {sueltas &&
                [-1.5, -0.5, 0.5, 1.5].map((k, i) => (
                  <path
                    key={`ch${i}`}
                    d={`M${fx.toFixed(1)} ${fy.toFixed(1)} q${(k * 10).toFixed(1)} ${-4 - i} ${(k * 22).toFixed(1)} ${(16 + i * 7).toFixed(1)}`}
                    stroke="#e4f3ff"
                    strokeWidth={2.2 - i * 0.3}
                    fill="none"
                    strokeLinecap="round"
                    className={styles.chorroElla}
                    style={{ animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              {sueltas &&
                [0, 1, 2, 3].map((i) => (
                  <g key={`gE${i}`} transform={`translate(${(fx - 9 + i * 6).toFixed(1)} ${(fy + 6).toFixed(1)})`}>
                    <ellipse rx="1.5" ry="2.3" fill="#eaf6ff" opacity="0.95" className={styles.escurre} style={{ animationDelay: `${i * 0.3}s` }} />
                  </g>
                ))}
            </g>
          );
        })()}
        {/* la mancha en el piso, si terminó afuera (lo que gotea va pegado a ella) */}
        {manchas.current.length > 0 && <g className={styles.mancha} pointerEvents="none" dangerouslySetInnerHTML={{ __html: charcoSvg(ellaX, PISO - 2, 18 + manchas.current.length * 6, 'leche', 11) }} />}
        {Array.from({ length: corazones }, (_, i) => (
          <path
            key={i}
            d="M0 4 C-6 -5 -13 2 0 13 C13 2 6 -5 0 4Z"
            className={styles.corazonSube}
            style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}
            transform={`translate(${centro - 40 + ((i * 37) % 80)} ${PISO - 200 - ((i * 23) % 40)})`}
          />
        ))}
    </g>
  );

  return (
    <>
      {capa && createPortal(pareja, capa)}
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

      {/* El lente de rayos X: una ventanita fija arriba, a la derecha; no se sale de la pantalla. */}
      {rayos && verga && (
        <div className={styles.rayosEl}>
          <svg viewBox="-46 -46 92 106" aria-hidden>
            <RayosX
              x={0}
              y={0}
              angulo={(Math.atan2(verga.punta[1] - verga.raiz[1], verga.punta[0] - verga.raiz[0]) * 180) / Math.PI}
              hondo={hondo}
              leche={leche}
              espasmo={espasmo}
              piel={otro.look.piel}
              otro={conRastro ? Math.max(0.2, 1 - mancha.current * 0.6) : 0}
              embarra={residuoBr}
              deQuien={residuo?.nombre ?? ''}
              ellaViene={sueltas}
              mojada={vecesElla}
            />
          </svg>
        </div>
      )}

      {/* En la mamada, el lente es un acercamiento a su cara de perfil, con él entrando en su boca. */}
      {rayos && mamando && (
        <div className={styles.rayosEl}>
          <svg viewBox="-46 -46 92 106" aria-hidden>
            <defs><clipPath id={`lb${uid.current}`}><circle r="40" /></clipPath></defs>
            <circle r="41.6" fill="#0f0a14" stroke="#7fe3ff" strokeWidth="1.4" />
            <g clipPath={`url(#lb${uid.current})`}>
              <rect x="-40" y="-40" width="80" height="80" fill="#2a2f45" />
              <g
                dangerouslySetInnerHTML={{
                  __html: caraDeCercaSvg({ id: `cc${uid.current}`, hondo: mamaBoca ? hondo * bajaK : 0, t: segundos.current, piel: otro.look.piel, pielElla: ELLA_3D.c.piel, labios: ELLA_3D.c.boca, pelo: ELLA_3D.c.pelo, ojos: ELLA_3D.c.ojos, corrida: mm?.fase === 'corrida', queda: escurreBoca, semilla: formaEscurre }),
                }}
              />
            </g>
            <text y="53" textAnchor="middle" fontSize="7.5" fill="#7fe3ff" letterSpacing="1.6" fontWeight="700">{ACTO_EN_ESCENA.etiquetaBoca}</text>
          </svg>
        </div>
      )}

      {/* El detalle: la entrada de cerca, en una viñeta arriba a la izquierda. */}
      {detalle && penetra && verga && (
        <div className={styles.detalleEl}>
          <Detalle
            hondo={hondo}
            piel={otro.look.piel}
            pielElla={ELLA_3D.c.piel}
            pelo={otro.look.pelo}
            leche={leche}
            espasmo={espasmo}
            ellaViene={sueltas}
            mojada={vecesElla}
            embarra={residuoBr}
            intimo={intimoElla}
          />
        </div>
      )}

      {/* Lo que ve él: arriba, sin mover la cámara del cuarto. */}
      {vista && (penetra || mamando) && (
        <VistaDeEl
          n={poseElla3D}
          gesto={gestoEllaFinal}
          ropa={ropaElla3D}
          giro={(mamando ? MO.vistaMamada : postura?.vista ?? { giro: 6, inclinar: 0 }).giro}
          inclinar={(mamando ? MO.vistaMamada : postura?.vista ?? { giro: 6, inclinar: 0 }).inclinar}
          hacia={mamando ? 'boca' : 'entrada'}
          hondo={mamando && pasoElFinal ? 0 : hondo}
          piel={otro.look.piel}
          rayos={rayos && !mamando}
          leche={leche}
          espasmo={espasmo}
          escurre={escurreBoca}
          manos={postura ? postura.brazosEncima : true}
          otro={conRastro && rayos ? Math.max(0.2, 1 - mancha.current * 0.6) : 0}
          embarra={residuoBr}
          ellaViene={sueltas}
          mojada={vecesElla}
          onCerrar={() => setVista(false)}
        />
      )}

      {/* Lo que se dice, en burbujas sobre quien lo dice; lo que piensas, en una nube sobre ti. */}
      {burbujas}

      {/* Tus controles: un HUD chico abajo. Los selectores solo se abren mientras eliges. */}
      <div className={styles.actoAbajo}>
      {extra}
      {fase === 'mamada' ? (
        <div ref={panelRef} className={styles.actoPanel} role="group" aria-label={ACTO_EN_ESCENA.panel}>
          <div>
            {/* arriba, en su propia fila: no tapa nada del minijuego */}
            <div className={styles.filaMamada}>
              <label className={cn(styles.intensidad, styles.intensidadMamada)}>
                <span>{ACTO_EN_ESCENA.intensidad}</span>
                <input type="range" min={0} max={100} value={intensidad} onChange={(ev) => setIntensidad(Number(ev.target.value))} />
                <b>{intensidad}</b>
              </label>
              <button type="button" className={styles.levantarBtn} onClick={() => ir('sube')}>
                {ACTO_EN_ESCENA.levantarte}
              </button>
            </div>
            {/* va sola: sin pantalla aparte ni botón que apretar; se ve en el cuarto, con los dos cuerpos */}
            <MamadaJuego sola pausada={desde < T_BAJAR} onProgreso={setMm} onFinish={alMamada} intensidad={intensidad} look={otro.look} />
          </div>
        </div>
      ) : (
        <div ref={panelRef} className={styles.hudActo} role="group" aria-label={ACTO_EN_ESCENA.panel}>
          {/* el selector abierto: una tira chica arriba de la barra, dentro del HUD, así la cámara sube a la pareja por encima */}
          {abierto && (
            <div className={styles.hudPop} role="group">
              {abierto === 'postura' && (
                <div className={styles.hudOpciones}>
                  {actos.map(([id, ico, nombre]) => (
                    <button key={id} type="button" className={cn(styles.hudOpcion, acto === id && !mamando && styles.hudOpcionOn)} aria-pressed={acto === id} onClick={() => { elegirActo(id); setAbierto(null); }} disabled={!puedeActo}>
                      <span aria-hidden>{ico}</span> {nombre}
                    </button>
                  ))}
                  <button type="button" className={styles.hudOpcion} onClick={() => { empezarMamada(); setAbierto(null); }} disabled={fase !== 'sube'}>
                    {ACTO_EN_ESCENA.arrodillarte}
                  </button>
                </div>
              )}
              {abierto === 'ritmo' && (
                <>
                  <div className={cn(styles.hudOpciones, styles.hudOpcionesUna)}>
                    {(['lento', 'firme', 'rapido'] as const).map((rt) => (
                      <button key={rt} type="button" className={cn(styles.hudOpcion, ritmo === rt && styles.hudOpcionOn)} aria-pressed={ritmo === rt} onClick={() => setRitmo(rt)}>
                        {SUBE_RITMO[rt]} {NOMBRE_RITMO[rt]}
                      </button>
                    ))}
                  </div>
                  <label className={styles.hudIntensidad}>
                    <span>{ACTO_EN_ESCENA.intensidad}</span>
                    <input type="range" min={0} max={100} value={intensidad} onChange={(ev) => setIntensidad(Number(ev.target.value))} />
                    <b>{intensidad}</b>
                  </label>
                </>
              )}
              {abierto === 'rastro' && panelResiduo && (
                <>
                <p className={styles.hudPopTitulo}>{excusas ? PANEL_EXCUSAS.titulo : ACTO_EN_ESCENA.queHaces}</p>
                <div className={styles.hudOpciones}>
                  {excusas
                    ? (Object.keys(EXCUSAS_RESIDUO) as IdExcusa[]).map((k) => (
                        <button key={k} type="button" className={styles.hudOpcion} onClick={() => elegirExcusa(k)}>
                          {EXCUSAS_RESIDUO[k].texto}
                          <small>{EXCUSAS_RESIDUO[k].detalle}</small>
                        </button>
                      ))
                    : (Object.keys(RESPUESTAS_RESIDUO) as RespuestaResiduo[]).filter((k) => k !== 'mentir' || resp.current.mentiraOk === null).map((k) => (
                        <button key={k} type="button" className={styles.hudOpcion} onClick={() => responder(k)}>
                          {RESPUESTAS_RESIDUO[k].texto}
                          <small>{RESPUESTAS_RESIDUO[k].detalle}</small>
                        </button>
                      ))}
                  {excusas && (
                    <button type="button" className={styles.hudOpcion} onClick={() => setExcusas(false)}>
                      {PANEL_EXCUSAS.volver}
                    </button>
                  )}
                </div>
                </>
              )}
            </div>
          )}

          {/* Ya va a terminar: ¿dónde? */}
          {pregunta && !abierto && (
            <div className={styles.hudPop} role="group" aria-label={PREGUNTA_DONDE.titulo}>
              <p className={styles.hudPopTitulo}>{PREGUNTA_DONDE.titulo}</p>
              <div className={cn(styles.hudOpciones, styles.hudOpcionesUna)}>
                {opsDonde.map((d) => (
                  <button key={d} type="button" className={cn(styles.hudOpcion, donde === d && styles.hudOpcionOn)} aria-pressed={donde === d} onClick={() => { setDonde(d); setPregunta(false); navigator.vibrate?.(15); }}>
                    <span>{DONDE_VIENE[d].ico} {DONDE_VIENE[d].texto}</span>
                  </button>
                ))}
                <button type="button" className={styles.hudOpcion} onClick={() => { setDonde(null); setPregunta(false); }}>
                  {PREGUNTA_DONDE.elDecide}
                </button>
              </div>
            </div>
          )}

          {/* {n} te llama: contestas o lo dejas sonar; en la línea, cuidas tu voz */}
          {llamada && (
            <div className={cn(styles.hudLlamada, llamada.fase === 'suena' && styles.hudLlamadaSuena)} role="group" aria-label={LLAMADA_ACTO.chip.replace('{n}', nombreEl)}>
              {llamada.fase === 'suena' ? (
                <>
                  <span className={styles.hudLlamadaQuien}>{LLAMADA_ACTO.chip.replace('{n}', nombreEl)}</span>
                  <div className={styles.hudLlamadaBotones}>
                    <button type="button" className={styles.hudLlamadaSi} onClick={contestarLlamada}>{LLAMADA_ACTO.contestar}</button>
                    <button type="button" className={styles.hudLlamadaBoton} onClick={dejarSonar}>{LLAMADA_ACTO.dejar}</button>
                  </div>
                </>
              ) : (
                <>
                  <p className={styles.hudLlamadaDice}>
                    <b>{LLAMADA_ACTO.enLinea.replace('{n}', nombreEl)}</b> {llamada.dice}
                  </p>
                  {llamada.fase === 'habla' && (
                    <>
                      <Medidor etiqueta={LLAMADA_ACTO.voz} valor={llamada.voz} limite={100} color="linear-gradient(90deg, #7fd6a4, #f2c14e, #e0457b)" veces={llamada.oyo} icono="👂" aria={LLAMADA_ACTO.voz} />
                      <div className={styles.hudLlamadaBotones}>
                        <button type="button" className={cn(styles.hudLlamadaBoton, llamada.tapada && styles.hudLlamadaOn)} aria-pressed={llamada.tapada} onClick={taparBoca}>{llamada.tapada ? LLAMADA_ACTO.destaparte : LLAMADA_ACTO.taparte}</button>
                        <button type="button" className={styles.hudLlamadaBoton} onClick={pedirQuieto}>{LLAMADA_ACTO.quieto}</button>
                        <button type="button" className={styles.hudLlamadaBoton} onClick={colgarLlamada}>{LLAMADA_ACTO.colgar}</button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* lo que pasa, en corto (lo dicho va en las burbujas) */}
          {narra && <p className={styles.hudNarra}>{narra}</p>}

          <div className={styles.hudMedidores}>
            <Medidor etiqueta={ACTO_EN_ESCENA.medidorEl} valor={t} limite={TERMINA_EN} color={`linear-gradient(90deg, #86c8ea, ${colorTermo})`} veces={veces} icono="💦" aria={ACTO_EN_ESCENA.excitacion} />
            <Medidor etiqueta={ACTO_EN_ESCENA.medidorElla} valor={tElla} limite={TERMINA_EN} color="linear-gradient(90deg, #f2a7c3, #b06ad9)" veces={vecesElla} icono="💧" aria={ACTO_EN_ESCENA.excitacionElla} />
            <button type="button" className={cn(styles.hudRedondo, rayos && styles.hudRedondoOn)} aria-pressed={rayos} onClick={() => setRayos((x) => !x)} title={ACTO_EN_ESCENA.rayosXDetalle} aria-label={ACTO_EN_ESCENA.rayosX}>
              ☢
            </button>
            <button type="button" className={cn(styles.hudRedondo, vista && styles.hudRedondoOn)} aria-pressed={vista} onClick={() => setVista((x) => !x)} title={ACTO_EN_ESCENA.suVistaDetalle} aria-label={ACTO_EN_ESCENA.suVista}>
              👁
            </button>
            <button type="button" className={cn(styles.hudRedondo, cerca && styles.hudRedondoOn)} aria-pressed={cerca} onClick={() => setCerca((x) => !x)} title={ACTO_EN_ESCENA.acercarDetalle} aria-label={ACTO_EN_ESCENA.acercar}>
              🎥
            </button>
            <button type="button" className={cn(styles.hudRedondo, detalle && styles.hudRedondoOn)} aria-pressed={detalle} onClick={() => setDetalle((x) => !x)} title={ACTO_EN_ESCENA.detalleDetalle} aria-label={ACTO_EN_ESCENA.detalle}>
              🔍
            </button>
          </div>

          {/* Él entró, o vio lo del otro: una píldora que avisa, sin detener nada */}
          {fase !== 'parando' && ((entro && r) || panelResiduo || (donde && !pregunta)) && (
            <div className={styles.hudAvisos}>
              {donde && !pregunta && (
                <Pildora abierto={false} onClick={() => setPregunta(true)}>
                  {DONDE_VIENE[donde].ico} {DONDE_VIENE[donde].texto}
                </Pildora>
              )}
              {entro && r && (
                <>
                  <span className={styles.hudAviso}>
                    👀 {nombreEl}: <b>{seFue ? ACTO_EN_ESCENA.seFue : r.nombre}</b>
                  </span>
                  <button type="button" className={styles.hudParar} onClick={parar} title={ACTO_EN_ESCENA.pararDetalle}>
                    ✋ {ACTO_EN_ESCENA.parar}
                  </button>
                </>
              )}
              {panelResiduo && (
                <Pildora abierto={abierto === 'rastro'} onClick={() => setAbierto((a) => (a === 'rastro' ? null : 'rastro'))} alerta>
                  {ACTO_EN_ESCENA.loVioChip.replace('{n}', nombreEl)}
                </Pildora>
              )}
            </div>
          )}

          <div className={styles.hudBarra}>
            <Pildora abierto={abierto === 'postura'} onClick={() => setAbierto((a) => (a === 'postura' ? null : 'postura'))} disabled={!puedeActo}>
              {(actos.find(([id]) => id === acto) ?? actos[0])[1]} {(actos.find(([id]) => id === acto) ?? actos[0])[2]}
            </Pildora>
            <Pildora abierto={abierto === 'ritmo'} onClick={() => setAbierto((a) => (a === 'ritmo' ? null : 'ritmo'))}>
              {SUBE_RITMO[ritmo]} {NOMBRE_RITMO[ritmo]}
            </Pildora>
            <button
              type="button"
              className={cn(styles.hudSostener, aprieta && styles.sostenerOn)}
              disabled={!puedeActo}
              onPointerDown={(ev) => {
                ev.currentTarget.setPointerCapture?.(ev.pointerId);
                setAbierto(null);
                apretarBoton();
              }}
              onPointerUp={soltarBoton}
              onPointerCancel={soltarBoton}
              onLostPointerCapture={soltarBoton}
              onContextMenu={(ev) => ev.preventDefault()}
              onKeyDown={(ev) => {
                if (ev.key === ' ' || ev.key === 'Enter') {
                  ev.preventDefault();
                  apretarBoton();
                }
              }}
              onKeyUp={soltarBoton}
              aria-pressed={aprieta}
              aria-label={ACTO_EN_ESCENA.sostener}
            >
              <span aria-hidden>💗</span>
              <span className={styles.pildoraTexto}>{aprieta ? ACTO_EN_ESCENA.apretando : ACTO_EN_ESCENA.sostener}</span>
            </button>
            <button type="button" className={styles.hudTerminar} onClick={acabar} disabled={fase === 'parando'} aria-label={ACTO_EN_ESCENA.terminar} title={ACTO_EN_ESCENA.terminar}>
              ✓
            </button>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

/** Suaviza el arranque de la bajada sin saltarse el tirón de `anticipo`. */
function suaveBajar(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}