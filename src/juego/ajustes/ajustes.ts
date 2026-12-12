/**
 * AJUSTES CENTRALES DEL JUEGO
 * ===========================
 * Todos los valores que se pueden tocar sin programar viven en `ajustes.json`:
 *
 *   ella.poses           poses sueltas de ella (las del probador y las del juego)
 *   el.parado            la pose de él de pie
 *   actos.abrazo         poses de los dos, tiempos y umbrales del abrazo
 *   actos.mamada         poses, tiempos, ritmo y caras de la mamada
 *   actos.momento        poses del momento a solas (abrazo, beso, perrito...), ritmos y reacciones de él
 *   actos.minijuego      carga, orgasmos y cámara del minijuego
 *   gestos               las caras: `id|nombre|a|h|as|abre|mx|my|forma|k|open|w|lado|extras`
 *   acciones             icono, texto y nombre corto de cada acción del menú (y si está activa)
 *   probador             las secuencias animadas del probador 🧪
 *   economia             precios, salario, préstamos e intereses (Fase 2)
 *
 * Se edita desde el panel `/editor` (guarda el archivo directo en disco al correr `npm run dev`)
 * o a mano. Este archivo solo le pone tipos al JSON para que el resto del juego lo use.
 */
import datos from './ajustes.json';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';

export type Ritmo = 'lento' | 'firme' | 'rapido';

/** Pose de él tal como se guarda: con nombre para el editor. */
export interface PoseChicoAjuste extends PoseChico {
  nombre: string;
  izq: [number, number];
  der: [number, number];
}

export interface Acto {
  nombre: string;
  descripcion: string;
  /** números sueltos: tiempos (s), separaciones (px), umbrales (0 a 100) */
  variables: Record<string, number>;
  ella: Record<string, Pose>;
  el: Record<string, PoseChicoAjuste>;
}

/** Una postura con penetración: las dos poses, cómo se miran y quién se mueve para que embonen. */
export interface PosturaAjuste {
  ella: Pose;
  el: PoseChicoAjuste;
  /** ella le da la espalda */
  deEspaldas: boolean;
  /** 0 a 1: se apoya sola en manos y rodillas */
  apoyo: number;
  /** quién se acomoda al punto de contacto: él (se acerca y apunta) o ella (se sube y baja) */
  mueve: 'el' | 'ella';
  /** 0 a 1: cuánto del empuje de él lo absorbe ella (se mece hacia él) */
  reparto: number;
  /** qué tanto entra (0 la punta, 1 hasta el fondo) en lo más afuera y lo más adentro del vaivén */
  hondo: [number, number];
  /** dónde se paran respecto al centro (px) */
  xElla: number;
  xEl: number;
  /** las manos de él se ven encima de ella (en su cadera o sus piernas) */
  brazosEncima: boolean;
  /** dónde le deja las manchas si no termina adentro */
  donde: 'cara' | 'espalda' | 'pecho';
  /** la vista de él: cómo se ve ella desde sus ojos (giro e inclinación de todo el cuerpo) */
  vista: { giro: number; inclinar: number };
  /** dónde pone las manos cada quien: `aca` es la mano del lado de la cámara y `alla` la del otro lado */
  agarres?: { ella?: ManosAjuste; el?: ManosAjuste };
  /** en qué orden se pintan las capas de los dos cuerpos (de atrás hacia adelante), como `ella.lejos` o `el.centro` */
  orden?: CapaPareja[];
  /** qué tanto se le mueve el cuerpo a cada quien con el vaivén (1 = lo normal) */
  vida?: { ella?: number; el?: number };
  /** arriba de él: las rodillas de ella se quedan en el piso y lo que sube y baja es su cadera (si no, sube toda ella) */
  planta?: 'rodillas';
  /** grados 3D directos que la pose plana no tiene (girar la cabeza, una pierna distinta de la otra, girar el codo…) */
  extra?: { ella?: Extra3DAjuste; el?: Extra3DAjuste };
}

export type Extra3DAjuste = Partial<Record<'cabezaGiro' | 'cuelloF' | 'hombros' | 'caderaDif' | 'rodillaDif' | 'giro' | 'abre' | 'dedos' | 'pmi' | 'pmd' | 'mi' | 'md', number>>;

export type CapaPareja = `${'ella' | 'el'}.${'lejos' | 'centro' | 'cerca'}`;
export type ManosAjuste = { aca?: AgarreAjuste; alla?: AgarreAjuste };
/** A dónde va una mano. */
export interface AgarreAjuste {
  /** del cuerpo del otro o del propio */
  de: 'otro' | 'yo';
  en: 'cabeza' | 'nuca' | 'hombro' | 'pecho' | 'espalda' | 'cintura' | 'cadera' | 'nalga' | 'muslo' | 'rodilla' | 'tobillo';
  /** de qué lado de ese cuerpo: el de la cámara, el otro o el centro */
  lado: 'aca' | 'alla' | 'centro';
  /** lo corre sobre esa parte: [hacia su lado, hacia los pies, hacia adelante] */
  mas?: [number, number, number];
  /** hacia dónde apunta el codo en la pantalla: [derecha, abajo, hacia la cámara] */
  codo?: [number, number, number];
}

export interface AccionAjuste {
  ico: string;
  /** puede llevar `{nombre}` o `{minutos}` */
  texto: string;
  corto: string;
  activa: boolean;
  minutos?: number;
}

export interface PasoProbador {
  /** id de una pose de `ella.poses`, o `acto/CLAVE` para una pose de un acto (ej. `mamada/ELLA_MAMA`) */
  pose: string;
  ir: number;
  quedarse: number;
  cara?: string;
  /** cambios sueltos sobre la pose (ej. `{ "fd": 130 }`) */
  cambios?: Partial<Pose>;
}

export interface AccionProbador {
  id: string;
  ico: string;
  nombre: string;
  repetir?: boolean;
  /** si es true, recorre todas las poses de ella */
  todas?: boolean;
  pasos: PasoProbador[];
}

/** Precios y reglas del dinero: salario, motel, sicario, préstamos, intereses y cobrador. */
export interface Economia {
  salarioSemanal: number;
  motel4h: number;
  cineEntrada: number;
  outfit: number;
  sicario: number;
  /** la pistola de R., con seis balas */
  arma: number;
  /** otra caja de seis balas */
  balas: number;
  /** diez bolsas negras */
  bolsas: number;
  /** cuatro pastillas para dormir */
  pastillas: number;
  /** un viaje en taxi a otra zona */
  taxi: number;
  /** lo que piden los policías por no ver nada */
  mordida: number;
  /** cuánto de deuda salda un favor */
  favorVale: number;
  /** lo más que presta un contacto: lealtad × esto */
  prestamoMaxPorLealtad: number;
  /** días sin molestia */
  graciaDias: number;
  interesDesdeDia: number;
  interesDiario: number;
  /** el interés acumulado nunca pasa de esta fracción del monto */
  interesTope: number;
  cobradorDia: number;
  /** multa de la policía al llevárselo */
  multaPolicia: number;
  /** cada día de psiquiátrico */
  psiquiatricoDia: number;
  /** reponer un conjunto de lencería */
  lenceria: number;
  /** el antojo que lo mandas a comprar */
  antojo: number;
}

export interface Ajustes {
  _info?: string;
  ella: { poses: Pose[] };
  el: { parado: PoseChicoAjuste };
  actos: {
    abrazo: Acto;
    mamada: Acto & { ritmo: Record<Ritmo, number>; fondo: Record<Ritmo, number>; caras: Record<'suave' | 'honda' | 'garganta', string>; pareja?: Pick<PosturaAjuste, 'agarres' | 'orden' | 'extra'> };
    momento: Acto & {
      mecer: Record<Ritmo, number>;
      empuje: Record<Ritmo, number>;
      sube: Record<Ritmo, number>;
      nombreRitmo: Record<Ritmo, string>;
      posesFuertes: string[];
      poseCerca: string;
      poseComoSiNada: string;
      reaccionesEl: Record<'seVa' | 'seQueda' | 'grita' | 'seEnoja' | 'llora', PoseChicoAjuste>;
      posturas: Record<'perrito' | 'misionero' | 'piernas' | 'encima' | 'reves' | 'agachada' | 'sentada' | 'cargada', PosturaAjuste>;
      vistaMamada: { giro: number; inclinar: number };
    };
    minijuego: Acto;
  };
  gestos: Record<'el' | 'ella' | 'otro', string[]>;
  acciones: Record<string, AccionAjuste>;
  probador: AccionProbador[];
  economia: Economia;
}

export const AJUSTES = datos as unknown as Ajustes;

export const ACTOS = AJUSTES.actos;

const ECONOMIA_BASE: Economia = {
  salarioSemanal: 10000,
  motel4h: 400,
  cineEntrada: 100,
  outfit: 700,
  sicario: 20000,
  arma: 15000,
  balas: 1500,
  bolsas: 60,
  pastillas: 380,
  taxi: 140,
  mordida: 25000,
  favorVale: 10000,
  prestamoMaxPorLealtad: 200,
  graciaDias: 7,
  interesDesdeDia: 10,
  interesDiario: 0.01,
  interesTope: 0.3,
  cobradorDia: 15,
  multaPolicia: 500,
  psiquiatricoDia: 300,
  lenceria: 350,
  antojo: 120,
};

/** La economía del juego; si alguien borró una clave del JSON, se usa la base. */
export const ECONOMIA: Economia = { ...ECONOMIA_BASE, ...(AJUSTES.economia ?? {}) };

/** Una variable numérica de un acto (si alguien la borró del JSON, usa `porDefecto`). */
export function variable(acto: keyof Ajustes['actos'], nombre: string, porDefecto: number): number {
  const v = AJUSTES.actos[acto].variables[nombre];
  return typeof v === 'number' && Number.isFinite(v) ? v : porDefecto;
}

/** Busca una pose de ella: `id` de `ella.poses` o `acto/CLAVE`. */
export function poseElla(ref: string, poses: readonly Pose[] = AJUSTES.ella.poses, actos: Ajustes['actos'] = AJUSTES.actos): Pose | undefined {
  const [acto, clave] = ref.split('/');
  if (clave) return (actos as unknown as Record<string, Acto | undefined>)[acto]?.ella[clave];
  return poses.find((p) => p.id === ref);
}

/** Texto, icono y nombre corto de una acción del menú, con `{nombre}`/`{minutos}` ya puestos. */
export function accion(id: string, vars: Record<string, string | number> = {}): AccionAjuste {
  const a = AJUSTES.acciones[id] ?? { ico: '•', texto: id, corto: id, activa: true };
  const todo = { minutos: a.minutos ?? '', ...vars };
  const poner = (t: string) => t.replace(/\{(\w+)\}/g, (_, k: string) => String((todo as Record<string, string | number>)[k] ?? ''));
  return { ...a, texto: poner(a.texto), corto: poner(a.corto) };
}
