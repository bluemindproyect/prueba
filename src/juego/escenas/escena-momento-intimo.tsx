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
import { PISO, esconditeDe } from '../escenario/escenario-cuartos-medidas';
import type { Final, Plan } from '../reacciones/reacciones-momento-a-solas';
import { climaxDe, lineaDe, ropaDe } from '../datos/frases-del-momento';
import { ACTO_EN_ESCENA, NOMBRE_POSTURA } from '../datos/textos-pantalla-sistemas';
import type { Tramo } from '../datos/frases-del-momento';
// Los cuerpos son 3D: se proyectan con una cámara y caen solos en el mismo marco (x = 120, piso = 438).
import { ELLA_3D, articulaciones3D, contacto3D, hombre3D, poseDeElla, poseDeEl, ropaDeElla, dibujarCuerpo3D } from '../cuerpo3d/cuerpo-3d';
import { POSTURAS, aEscena, encajar, esPostura, hondoDe } from '../animaciones/animacion-posturas';
import type { IdPostura } from '../animaciones/animacion-posturas';
import { climaxElla, lineaAdentro, lineaDePostura, lineaEnLaBoca } from '../datos/frases-de-posturas';
import { Burbuja, Medidor, Pildora, partirLinea } from './hud-del-acto';
import type { Camara } from '../escenario/escenario-caminar';
import { RayosX, VistaDeEl } from './vista-rayos-x';
import { vergaRayos } from '../cuerpo3d/verga-2d';
import { manchasSvg } from '../cuerpo3d/manchas';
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
type ActoMomento = 'cerca' | 'abrazo' | 'beso' | 'depie' | IdPostura;
const ACTOS_MOMENTO: [ActoMomento, string, string][] = [
  ['cerca', '🫦', 'Acercarte'],
  ['abrazo', '🤍', 'Abrazo'],
  ['beso', '💋', 'Beso'],
  ['depie', '🔥', 'De pie'],
  ...(Object.keys(NOMBRE_POSTURA) as IdPostura[]).filter((id) => id in POSTURAS).map((id): [ActoMomento, string, string] => [id, NOMBRE_POSTURA[id][0], NOMBRE_POSTURA[id][1]]),
];
/** Cuánto sube la excitación en cada acto (se multiplica por el ritmo y la intensidad). */
const SUBE_ACTO: Record<ActoMomento, number> = {
  cerca: 0.25, abrazo: 0.6, beso: 0.8, depie: 1.1,
  perrito: 1.3, misionero: 1.15, piernas: 1.4, encima: 1.35, reves: 1.3, agachada: 1.3, sentada: 1.1, cargada: 1.25,
};
/** Qué tanto entra de pie, de frente (0 la punta, 1 hasta el fondo). */
const HONDO_DEPIE: [number, number] = [0.2, 0.85];
/** En la mamada: qué tanto le entra en la boca en cada profundidad. */
const HONDO_MAMADA: Record<'suave' | 'honda' | 'garganta', [number, number]> = { suave: [0.12, 0.45], honda: [0.3, 0.75], garganta: [0.55, 1] };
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
  /** cambia cuando él entra desde afuera (abriste la puerta o llegó el cerrajero) */
  entra?: number;
  onFin: (final: Final, alcanzado: number, reaccion?: Reaccion, mamada?: ResultadoM, segundos?: number, residuo?: ResiduoFin, veces?: number, vecesElla?: number) => void;
}

export function Momento({ escena, ancho, capa, x, lugar, otro, nombreEl, etapa, plan, conEl = false, residuo = null, lenceria = null, entra = 0, extra = null, onTapa, camara, onFin }: Props) {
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
  // Los rayos X (ver por dentro) y su vista (lo que ve él).
  const [rayos, setRayos] = useState(true);
  const [vista, setVista] = useState(false);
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
  const [linea, setLinea] = useState(plan.publico ? 'Le bajas el pantalón ahí mismo.' : 'Cierras la puerta.');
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
    const alcanzado = vecesRef.current > 0 ? Math.max(TERMINA_EN, tope.current) : tope.current;
    window.setTimeout(() => alFin.current(final, alcanzado, reaccion ?? undefined, mamadaHecha.current, segundos.current, residuo ? { ...resp.current, mancha: mancha.current } : undefined, vecesRef.current, vecesEllaRef.current), espera);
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
      const k = SUBE[ritmoRef.current] * SUBE_ACTO[actoRef.current] * (0.3 + (1.4 * intRef.current) / 100);
      if (apretaRef.current) setT((v) => v + k * GANA * 0.05);
      else setT((v) => Math.max(0, v - BAJA * 0.05));
      // tú también subes: con el ritmo, la intensidad y lo que te gusta esa postura
      const kE = SUBE[ritmoRef.current] * (GUSTA_ELLA[actoRef.current] ?? 0.5) * (0.3 + (1.4 * intRef.current) / 100) * 1.15;
      if (apretaRef.current) setTElla((v) => v + kE * GANA * 0.05);
      else setTElla((v) => Math.max(0, v - BAJA * 0.6 * 0.05));
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  // Cruza el límite: él termina, y la excitación se queda en REARME para la siguiente.
  // Si estaba adentro (en una postura o de pie, ya desnudos), se viene adentro.
  useEffect(() => {
    if (t < TERMINA_EN) return;
    const a = actoRef.current;
    const adentro = (a === 'depie' || esPostura(a)) && faseRef.current !== 'decide';
    setVeces((v) => v + 1);
    if (adentro) setLeche((v) => v + 1);
    setT(REARME);
    setEspasmo(true);
    // si ya sabe y no se ha calmado, no termina como enamorado
    const sabe = rastroRef.current === 've' || rastroRef.current === 'noCree';
    setLinea(sabe ? lineaSabe('termina', Math.random).replace(/\{n\}/g, nombreEl) : adentro ? lineaAdentro(Math.random) : climaxDe(Math.random));
    navigator.vibrate?.([40, 50, 40, 50, 80]);
    const id = window.setTimeout(() => setEspasmo(false), 1400);
    // se vino adentro encima de lo del otro: lo piensas
    const id2 = adentro && embarraRef.current ? window.setTimeout(() => pensar('adentro'), 1800) : 0;
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(id2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  // Te vienes tú: lo aprietas, tiemblas y sueltas; lo que sale moja y mancha.
  useEffect(() => {
    if (tElla < TERMINA_EN) return;
    setVecesElla((v) => v + 1);
    setTElla(35);
    setEspasmoElla(true);
    sueltaHasta.current = segundos.current + 3;
    setLinea((l) => climaxElla(Math.random, l));
    navigator.vibrate?.([60, 40, 60, 40, 120]);
    const id = window.setTimeout(() => setEspasmoElla(false), 2200);
    return () => window.clearTimeout(id);
  }, [tElla]);

  /** Él entra al cuarto: los ve y reacciona, pero el acto sigue hasta que tú lo pares. */
  const entrar = () => {
    if (fin.current || entroRef.current || faseRef.current === 'parando') return;
    entroRef.current = true;
    setReaccion(elegirReaccion(etapa));
    setDesdeEntro(0);
    navigator.vibrate?.([30, 60, 30]);
  };

  // Ahí mismo y con él en el cuarto: ya los está viendo.
  useEffect(() => {
    if (!(plan.entra && plan.publico)) return;
    const id = window.setTimeout(entrar, 1800);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.entra, plan.publico]);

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
  // Por dónde aparece él (Daniel) cuando los ve: del lado más amplio del cuarto.
  const puertaX = centro > ancho / 2 ? centro - 216 : centro + 150;
  // lo que ya pasó no se deshace: la ropa y el cuerpo siguen lo más alto que llegó
  const tt = Math.max(t, tope.current);

  const separados = fase === 'parando';
  // La postura que elegiste (perrito, misionero, encima…), salvo cuando él entra o ella se aparta.
  const postura = !separados && fase !== 'decide' && !mamando && esPostura(acto) ? POSTURAS[acto] : null;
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
  const tramoActo = acto === 'depie' || esPostura(acto) ? 3 : acto === 'beso' ? 1 : 0;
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
  // Si terminó afuera (abrazados o besándose), le deja manchas en el pecho; adentro no se ven: se ven por rayos X.
  if (veces > leche && !manchas.current) manchas.current = { donde: 'pecho', fuerza: 0.6 + intensidad / 100 };
  // Suda más con la intensidad.
  const sudor = Math.min(10, Math.max(0, Math.floor(((t - 45) / 8 + intensidad / 25) * (0.5 + intensidad / 100))));
  // Lo que chorrea: desde que entra en una postura (o de pie) hasta que él entra o ella se aparta; si ya se vino adentro, blanco.
  const chorrea = (!!postura || depie) && (enActo >= 4 || leche > 0);
  const charco = chorrea ? Math.min(26, Math.max(leche * 8, (enActo - 4) * 1.4)) : 0;

  // --- 3D: se traduce todo lo de arriba a cuerpos, ropa y cámara ---
  // De pie se miran; cuando él entra o ella se aparta, ella gira hacia la puerta.
  // En las posturas de espaldas (perrito, agachada, al revés) le da la espalda.
  const ellaGira = postura ? (postura.deEspaldas ? GIRO + 180 : GIRO) : fase === 'parando' ? -GIRO : GIRO;
  // él la sigue mirando aunque ella se voltee
  const otroGira = postura ? -GIRO : -ellaGira;
  // De perrito se apoya en el piso (el apoyo la inclina sola hasta que las manos tocan el suelo).
  // Arrodillada (mamada) va derecha: con apoyo se tumbaba en el piso.
  const apoyoElla = mamando ? 0 : postura ? postura.apoyo * Math.min(1, Math.max(0, enActo / 1.2)) : 0;
  const poseElla3D = { ...poseDeElla(poseElla), apoyo: apoyoElla };
  // Hay penetración en las posturas y de pie, ya sin ropa.
  const penetra = (!!postura || depie) && desnudoEl;
  embarraRef.current = conRastro && penetra && fase !== 'parando';
  // Se le levanta con la excitación; después de terminar afuera baja un poco (adentro se queda).
  const poseOtroBase3D = poseDeEl({ ...poseOtro, cab: seLaMira ? (poseOtro.cab ?? 0) + 24 : poseOtro.cab, ereccion: penetra ? 1 : espasmo && !mamando ? 0.55 : ereccion });

  // Que embonen: la verga de él llega a la entrada de ella (o a su boca) con lo hondo que pide el vaivén.
  const mamaBoca = mamando && !pasoElFinal;
  const [hMin, hMax] = mamando ? HONDO_MAMADA[profM] : postura?.hondo ?? HONDO_DEPIE;
  const hondo = mamando ? (mm?.fase === 'corrida' ? hMax : hMin + (hMax - hMin) * env) : seLaMira ? -0.45 : espasmo ? hMax : hondoDe([hMin, hMax], faseEmpuje, intensidad);
  const subeBase = mamando ? subeM : 0;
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

  // Jadea (el pecho sube y baja rápido) cuando el acto ya va en serio y la intensidad es alta.
  const jadea = !separados && fase !== 'decide' && t >= 30 && intensidad >= 45;
  // Ella, con sus manchas si ya terminó él.
  const ellaSvg = (
    <g transform={poner(ellaX, 1, SE, ellaSube)}>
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
    const otra = (l: string) => (esPostura(acto) && n++ % 2 === 0 ? lineaDePostura(acto, Math.random, l) : lineaDe(tramo, ritmo, Math.random, l, escena));
    // recién calmado: se queda un rato lo que le dijiste
    if (!rastroCara) setLinea(otra);
    const id = window.setInterval(() => setLinea(otra), 5200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tramo, ritmo, fase, escena, acto, rastroCara]);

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
            <g transform={poner(puertaX + 40 - (reaccion === 'seVa' ? Math.max(0, desdeEntro - 3) * 30 : 0), 1, SC)}>
              <g
                dangerouslySetInnerHTML={{
                  __html: dibujarCuerpo3D(pjDaniel, poseDeEl(reaccion && desdeEntro > 1 ? { ...POSE_REACCION[reaccion], paso: reaccion === 'seVa' && desdeEntro > 3 ? Math.sin(desdeEntro * 9) : 0 } : CHICO_PARADO), {
                    gesto: g(caraEl),
                    uid: `h${uid.current}`,
                    // los mira a ellos (y si se va, le da la espalda)
                    giro: (puertaX < centro ? GIRO : -GIRO) * (reaccion === 'seVa' && desdeEntro > 3 ? -1 : 1),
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
            {/* Rayos X: la verga adentro de ella, y la leche si ya se vino. */}
            {rayos && verga && hondo > 0 && (
              <g pointerEvents="none" className={styles.rayosFantasma}>
                <g dangerouslySetInnerHTML={{ __html: vergaRayos(verga.entrada, verga.punta, Math.hypot(verga.punta[0] - verga.raiz[0], verga.punta[1] - verga.raiz[1]) * 0.3) }} />
                {leche > 0 && <circle cx={verga.punta[0]} cy={verga.punta[1]} r={1.6 + Math.min(4, leche) * 0.7 + (espasmo ? 1.2 : 0)} fill="#fff" opacity="0.9" />}
              </g>
            )}
            {/* Se vino en su boca: le escurre blanco por la barbilla. */}
            {escurreBoca && (
              <g pointerEvents="none">
                <path d={`M${(boca[0] - 0.6).toFixed(1)} ${boca[1].toFixed(1)} q1.4 3 0.4 6 q-0.8 3 0.6 6`} stroke="#fbfbf6" strokeWidth="1.9" strokeLinecap="round" fill="none" opacity="0.95" />
                <ellipse cx={boca[0]} cy={boca[1]} rx="2.2" ry="1.3" fill="#fbfbf6" />
                {[0, 1, 2].map((i) => (
                  <g key={`b${i}`} transform={`translate(${(boca[0] + 0.2).toFixed(1)} ${(boca[1] + 12).toFixed(1)})`}>
                    <ellipse rx="1.3" ry="2" fill="#fff" className={styles.escurre} style={{ animationDelay: `${i * 0.6}s` }} />
                  </g>
                ))}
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
        {chorrea && (() => {
          // desde su entrada hasta el piso; blanco si ya se vino adentro
          const [gx, gy] = goteo;
          const largo = Math.max(0, PISO - 3 - gy);
          const color = leche > 0 ? '#fbfbf6' : '#eef3f6';
          return (
            <g pointerEvents="none">
              <ellipse cx={gx + 2} cy={PISO - 2} rx={charco} ry={charco * 0.2} fill={color} opacity={leche > 0 ? 0.9 : 0.75} />
              {largo > 6 && (
                <path
                  d={`M${gx.toFixed(1)} ${gy.toFixed(1)} q2.5 ${(largo / 4).toFixed(1)} -0.6 ${(largo / 2).toFixed(1)} q-3 ${(largo / 4).toFixed(1)} 1 ${(largo / 2).toFixed(1)}`}
                  fill="none"
                  stroke={color}
                  strokeOpacity={leche > 0 ? 0.85 : 0.55}
                  strokeWidth={leche > 0 ? 2.2 : 1.8}
                  strokeLinecap="round"
                />
              )}
              {[0, 1, 2].map((i) => (
                <g key={`c${i}`} transform={`translate(${(gx + i * 1.5).toFixed(1)} ${(gy + 3 + i * 4).toFixed(1)})`}>
                  <ellipse rx="1.5" ry="2.4" fill="#fff" opacity="0.9" className={styles.escurre} style={{ animationDelay: `${i * 0.55}s` }} />
                </g>
              ))}
            </g>
          );
        })()}
        {/* lo que sueltas tú al venirte: sale a chorros, moja el piso y a él, y la mancha se queda */}
        {(sueltas || vecesElla > 0) && (() => {
          const [fx, fy] = entradaElla;
          const charcoE = 12 + vecesElla * 9;
          return (
            <g pointerEvents="none">
              {vecesElla > 0 && (
                <>
                  <ellipse cx={fx} cy={PISO - 2} rx={charcoE} ry={charcoE * 0.22} fill="#9cc6e6" opacity="0.32" />
                  <ellipse cx={fx - 3} cy={PISO - 2.6} rx={charcoE * 0.5} ry="1.3" fill="#ffffff" opacity="0.4" />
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
        {/* la mancha y el goteo del final, si terminó afuera */}
        {veces > leche && (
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
        <div ref={panelRef} className={cn(styles.actoPanel, styles.actoPanelMamada)} role="group" aria-label={ACTO_EN_ESCENA.panel}>
          <div className={styles.mamadaCapa}>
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
            <MamadaJuego pausada={desde < T_BAJAR} onProgreso={setMm} onFinish={alMamada} intensidad={intensidad} look={otro.look} />
          </div>
        </div>
      ) : (
        <div ref={panelRef} className={styles.hudActo} role="group" aria-label={ACTO_EN_ESCENA.panel}>
          {/* el selector abierto: una tira chica arriba de la barra, dentro del HUD, así la cámara sube a la pareja por encima */}
          {abierto && (
            <div className={styles.hudPop} role="group">
              {abierto === 'postura' && (
                <div className={styles.hudOpciones}>
                  {ACTOS_MOMENTO.map(([id, ico, nombre]) => (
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
          </div>

          {/* Él entró, o vio lo del otro: una píldora que avisa, sin detener nada */}
          {fase !== 'parando' && ((entro && r) || panelResiduo) && (
            <div className={styles.hudAvisos}>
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
              {(ACTOS_MOMENTO.find(([id]) => id === acto) ?? ACTOS_MOMENTO[0])[1]} {(ACTOS_MOMENTO.find(([id]) => id === acto) ?? ACTOS_MOMENTO[0])[2]}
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