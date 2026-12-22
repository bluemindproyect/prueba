import type { Estado } from './reacciones-del-mundo';
import { modsVacios } from './rutina-efectiva';
import { CONJUNTOS } from '../datos/textos-lenceria';
import type { ModsRutina } from './rutina-efectiva';

/**
 * Los sistemas que se acoplan al mundo: rutina con distracciones, teléfono, dinero, puerta,
 * cuerpo, contactos, sicario, rumores, tablero de él, planes y salidas. Viven en el mismo
 * `Estado` (campos de primer nivel), así que todo se lee y se escribe en un solo lugar y se
 * guarda con la misma clave `a-sus-espaldas-mundo-v1`. Una partida vieja sin estos campos se
 * completa con `sistemasFrescos()` al revivir.
 *
 * Los minutos de los sistemas son absolutos: `dia × 1440 + reloj`.
 */

export type Rng = () => number;

export type TipoDistraccion = 'comprar' | 'favor' | 'llamar' | 'escribir' | 'tarde';
/** El color de la burbuja de él. */
export type Animo = 'azul' | 'verde' | 'ambar' | 'naranja' | 'rojo' | 'gris';
/** De dónde sale un pago. */
export type Fuente = 'tarjeta' | 'efectivo' | 'cartera' | 'otro' | 'partir' | 'favor';

export interface Mensaje {
  id: string;
  de: 'el' | 'yo';
  texto: string;
  en: number;
  foto?: string;
  leido: boolean;
  /** escrito a alguien que ya no está: una palomita y nunca «visto» */
  alVacio?: boolean;
  /** una queja de él cuando está loco: puede ser cierta o invento (se ven igual) */
  queja?: { cierta: boolean; contestada: boolean };
  /** de qué te pregunta (para ofrecerte respuestas que vayan con la pregunta) */
  tema?: string;
}

export type TipoFoto = 'frontal' | 'conOtro' | 'sabana' | 'techo' | 'pared' | 'pulsera' | 'casa' | 'demanda';
export interface Foto {
  id: string;
  tipo: TipoFoto;
  en: number;
  lugar: string;
  /** a quién se ve en la foto además de ti */
  con: string | null;
  desnuda: boolean;
  mancha: boolean;
  donde: 'galeria' | 'oculto' | 'papelera';
  borrada?: number;
  /** ya la vio él (no cuenta dos veces) */
  vista?: boolean;
}

export interface Boleto {
  id: string;
  concepto: string;
  lugar: string;
  en: number;
  monto: number;
  tipo: 'cargo' | 'transferencia';
  justificado: boolean;
  /** ya entró como ficha al tablero de él */
  registrado: boolean;
  /** el cargo que se ve en el estado de cuenta (el del sicario no dice «sicario») */
  nombre?: string;
}

export interface Deuda {
  id: string;
  acreedor: string;
  /** capital que falta */
  monto: number;
  /** minuto en que se pidió */
  desde: number;
  dias: number;
  intereses: number;
  /** favores que le debes por refinanciar o por pagar con favores sin cumplir */
  favorPendiente: number;
  recordado: boolean;
  cobrador: boolean;
  cerrada: boolean;
}

export type EstadoPuerta = 'abierta' | 'cerrada' | 'seguro';
export interface Puerta {
  estado: EstadoPuerta;
  lugar: string | null;
  /** él está del otro lado, tocando */
  tocando: boolean;
  desde: number | null;
  toques: number;
  anillo: number;
  /** 0 toca · 1 golpea · 2 forcejea · 3 llama · 4 cerrajero */
  escalon: number;
  mentiras: number;
  paciencia: number;
  proximoToque: number;
  /** ya viene el cerrajero */
  cerrajero: boolean;
}

export type ErrorVestir = 'botones' | 'costura' | 'falta' | 'ajena';
export interface Cuerpo {
  manchas: number;
  /** sin ropa después del momento: hay que vestirse */
  desnuda: boolean;
  errores: ErrorVestir[];
  /** los errores ya se ven en rojo (con espejo, antes de abrir) */
  marcados: boolean;
  sudorReal: number;
  sudorFalso: number;
  cansancio: number;
  /** de quién es el olor que traes */
  olorDe: string | null;
  /** lo que él ya te notó (no cuenta dos veces hasta que te limpies) */
  vistos: string[];
  /** hasta qué minuto (día × 1440 + reloj) te tiemblan las piernas */
  temblorHasta: number;
  /** traes lo de él seco en la cara o el pelo (se quita bañándote) */
  cara: boolean;
  /** cuánto de lo del otro traes adentro (0 a 100): bañarte no lo quita, hay que lavarse ahí abajo */
  adentro: number;
  /** dónde te quedó encima y qué tanto: se ve sobre ti hasta que te bañes */
  dondeManchas?: { donde: 'cara' | 'pecho' | 'espalda'; fuerza: number }[];
}

export interface Bano {
  ducha: boolean;
  vapor: number;
  hueco: boolean;
  entreabierta: boolean;
}

export type TipoContacto = 'testigo' | 'conocido' | 'amante' | 'roommate' | 'sicario' | 'cobrador' | 'expareja' | 'policia' | 'psiquiatrico' | 'madre';
export type TipoDemanda = 'foto' | 'favor' | 'dinero' | 'beso' | 'noche';
export interface Visto {
  acto: string;
  actoId: string;
  con: string;
  en: number;
  lugar: string;
}
export interface Contacto {
  id: string;
  nombre: string;
  tipo: TipoContacto;
  /** si es una persona del mundo, su id */
  persona: string | null;
  bio: string;
  vio: Visto | null;
  lealtad: number;
  /** minuto en que se le acaba la paciencia (abre el candado) */
  vence: number | null;
  /** cuánto duraba el temporizador cuando arrancó (para el color) */
  total: number;
  demanda: TipoDemanda | null;
  /** qué tan grande es la siguiente demanda */
  liston: number;
  historial: string[];
  archivado: boolean;
  /** ya habló (soltó lo que sabe) */
  candado: boolean;
  muerto: boolean;
  /** tiene encima al sicario: sus demandas ya no sirven */
  congelado: boolean;
  /** lo que su testimonio le sumó a él (para restarlo si muere) */
  aporteQuiebre: number;
  /** favores que te debe */
  favorDebe: number;
  /** a quién le pasa los chismes (ids de contacto, persona o 'daniel') */
  flechas: string[];
  piel: string;
  pelo: string;
}

export interface Sicario {
  objetivo: string | null;
  plazo: number | null;
  precio: number;
  pago: Fuente | null;
  pagado: number;
}

/** Un chisme que viaja por la red hasta él. */
export interface Rumor {
  id: string;
  actoId: string;
  acto: string;
  con: string | null;
  lugar: string;
  hora: number;
  /** dónde está ahora (id de contacto o de persona, o 'yo' si lo sembraste) */
  nodo: string;
  exactitud: number;
  saltos: number;
  proximo: number;
  visitados: string[];
  propio: boolean;
  muerto: boolean;
  llego: boolean;
  /** retenido por alguien leal o comprado */
  detenido: boolean;
}
export interface FlechaViva {
  de: string;
  a: string;
  hasta: number;
}

export type TipoEvidencia = 'boleto' | 'rastro' | 'foto' | 'testimonio' | 'hora' | 'cruce' | 'falsa' | 'prenda';
export interface Evidencia {
  id: string;
  tipo: TipoEvidencia;
  peso: number;
  lugar: string;
  hora: number;
  persona?: string;
  actoId?: string;
  texto: string;
  rota: boolean;
  falsa: boolean;
  /** ya cerró un hilo alguna vez: cuenta aunque su pareja se rompa */
  hilada: boolean;
}
export interface Tablero {
  enfriado: number;
  contradicciones: number;
  ultimaEvidencia: number;
  ultimoDiaEnfriado: number;
  confrontado: boolean;
  /** último umbral cruzado (25, 50, 75, 100) */
  umbral: number;
  ultimaPregunta: number;
}

export type EstadoPlan = 'pendiente' | 'abierto' | 'cumplido' | 'fallado' | 'cancelado';
export interface PlanCal {
  id: string;
  tipo: 'compartido' | 'privado';
  titulo: string;
  con: string | null;
  lugar: string;
  de: number;
  a: number;
  estado: EstadoPlan;
  /** con qué choca: su rutina, otro plan a la misma hora, o otro plan en el mismo lugar */
  choque: 'rutina' | 'franja' | 'lugar' | null;
  fuiste: boolean;
  reclamo: number | null;
}

export interface Compromiso {
  id: string;
  texto: string;
  /** a qué hora dijiste */
  hora: number;
  lugar: string | null;
  tipo: 'llegada' | 'estoy';
  revisado: boolean;
}

export interface Instanciada {
  persona: string;
  lugar: string;
  hasta: number;
  plan: string | null;
  oculto: boolean;
}

export interface Noche {
  fase: 'despedida' | 'sola' | 'regreso' | 'fin';
  motivo: string;
  sale: number;
  vuelve: number;
  /** la hora que quedó dicha */
  dicha: number | null;
  proximaPregunta: number;
  vasos: boolean;
  musica: boolean;
  fotoCasa: boolean;
  ultimoAviso: boolean;
  /** el desvío de su rutina (su noche fuera) */
  desvio: string;
  /** vuelve antes de la hora, sin avisar */
  temprano: boolean;
  /** invitaste a alguien y limpias al terminar */
  limpiar: boolean;
  /** cómo lo recibes */
  recibir: 'puerta' | 'recogido' | 'amiga' | 'dormir' | null;
}

export interface Fachada {
  fase: 'entrada' | 'fuera' | 'regreso' | 'recogida' | 'fin';
  recoge: number;
  cambiada: boolean;
  porAtras: boolean;
  caminadora: number;
  entrenadorComenta: boolean;
  esperando: boolean;
  /** la hora del registro */
  entro: number;
  /** cuándo te llama */
  llamada: number;
  /** ya te llamó */
  llamo: boolean;
  /** qué tan creíble llegas a la recogida (pesas, sudor, ropa usada) */
  creible: number;
  /** el desvío de su rutina para recogerte */
  desvio: string;
}

export interface Visita {
  de: string;
  saludo: 'nombre' | 'directo' | 'baja' | 'cuarto' | null;
  llegada: number;
  roommates: string[];
  /** ya te escribió él mientras estabas ahí */
  escribio: boolean;
  /** no le contestaste: hay que devolverle al salir */
  silencio: boolean;
}

export interface Amante {
  conformidad: number;
  /** cuántas peticiones le has cumplido (número, visto, dormir, de día, conocer a él) */
  nivel: number;
  /** petición pendiente (índice) */
  pide: number | null;
  proxima: number;
  ultimatum: number | null;
  cortado: boolean;
  promesa: number | null;
  /** el último día que estuviste con él */
  dia: number;
}

export interface OpcionS {
  id: string;
  texto: string;
  detalle?: string;
  off?: boolean;
}
export type TipoSituacion =
  | 'pagar'
  | 'puerta'
  | 'entro'
  | 'vuelveAntes'
  | 'cruceAmantes'
  | 'noche-despedida'
  | 'noche-sola'
  | 'noche-regreso'
  | 'casa-llegada'
  | 'casa-cuarto'
  | 'casa-salida'
  | 'gym-entrada'
  | 'gym-llamada'
  | 'gym-regreso'
  | 'gym-recogida'
  | 'cartera'
  | 'ascensor'
  | 'amante'
  | 'escenaPago'
  | 'cobrador'
  | 'confrontacion'
  | 'bano'
  | 'cobro'
  | 'demanda'
  | 'encierro'
  | 'visita'
  | 'final'
  | 'velorio'
  | 'acusacion'
  | 'aviso'
  | 'prenda'
  | 'vestir'
  | 'mochila'
  | 'bolsa'
  | 'preso'
  | 'soltar'
  | 'explicar'
  | 'cateo';
export interface Situacion {
  id: string;
  tipo: TipoSituacion;
  titulo: string;
  texto: string;
  opciones: OpcionS[];
  datos: Record<string, string | number | boolean>;
  urgente?: boolean;
}

export type TipoEvento =
  | 'cerrajero'
  | 'confrontacion'
  | 'cruce'
  | 'entrada'
  | 'escenaPago'
  | 'cobro'
  | 'testigo'
  | 'acusacion'
  | 'mensaje'
  | 'rastro'
  | 'ambiente'
  | 'toque';
export interface Evento {
  id: string;
  tipo: TipoEvento;
  prioridad: number;
  en: number;
  /** el cuarto donde pasa (los de más prioridad cancelan los temporizadores de los menores) */
  lugar: string | null;
  datos: Record<string, string | number | boolean>;
  cancelable: boolean;
}

/** Señales para la pantalla (contadores: cuando cambian, la pantalla reacciona). */
export interface Senal {
  /** él entra al cuarto donde estás (el momento pasa a «decide») */
  entra: number;
  entraCon: 'el' | 'cerrajero';
  /** sube la excitación del momento (él contesta con amor) */
  impulso: number;
  /** ella suda más */
  sudor: number;
  /** cambio de color del medallón/burbuja para el sonido */
  golpe: number;
  /** él suelta una queja en voz alta (globo encima de él; el texto va en `quejaTexto`) */
  queja: number;
}

export interface Prefs {
  /** esquina del medallón: arriba/abajo + izquierda/derecha */
  esquina: 'ai' | 'ad' | 'bi' | 'bd';
  punto: boolean;
  sonido: boolean;
}

/** Lo que llevas con un contacto en el menú de coartadas. */
export interface CuentaCoartada {
  usos: number;
  /** hasta qué minuto una coartada sigue recargándose (repetirla antes rinde la mitad) */
  recargaHasta: number;
  /** favores que le debes (a los 3 viene a cobrar) */
  favores: number;
  /** le dijiste que no al cobro: no te cubre hasta que pagues */
  bloqueado?: boolean;
}

/** Un cobro de coartadas que se cumple con un encuentro (se revisa al terminar el momento). */
export interface CobroPendiente {
  contacto: string;
  persona: string | null;
  tipo: 'amiga' | 'hermano' | 'companero';
  meta: number;
  /** hasta cuándo vale */
  hasta: number;
}

/** Cómo terminó el ciclo con él (los finales de Daniel). */
export type FinalEl = 'cortado' | 'asesinado' | 'loco' | 'coma' | 'depresion';

export type Dosis = 'ninguna' | 'alterar' | 'sedar';
export interface Encierro {
  tipo: 'carcel' | 'psiquiatrico';
  /** cuándo llegan por él (policía 20 min, ambulancia 40 min) */
  llega: number;
  desde: number;
  hasta: number;
  /** cuánto dura en minutos (se cuenta desde que se lo llevan) */
  dura: number;
  dosis: Dosis;
  /** veces que le subiste la dosis */
  subidas: number;
  visitas: number;
  /** id del delito o del motivo */
  motivo: string;
  /** el cargo no cuadra con lo que él hace: lo sueltan antes (−30 %) */
  incoherente: boolean;
  /** su familia firmó (más de 30 días) */
  firma: boolean;
  /** cuándo se vuelve a quejar (con dosis alta) */
  proximaQueja: number;
  /** ya se lo llevaron */
  dentro: boolean;
  /** le prometiste sacarlo pronto */
  promesa: boolean;
  /** última vez que le cobraron el día */
  ultimoCobro: number;
}

export interface Hospital {
  dias: number;
  pagaQuien: 'yo' | 'familia';
  visitas: number;
  desde: number;
}

/** Lo que el motor va contando para el resumen del daño. */
export interface CuentaDanio {
  vistos: number;
  llantos: number;
  gritos: number;
  gastado: number;
  mentiras: number;
  seguros: number;
  encierros: number;
}

export interface ResumenDanio extends CuentaDanio {
  dias: number;
  conOtros: number;
  contactos: number;
  dinero: number;
  final: FinalEl;
}

/** El chat de alguien que ya no está: se apaga, no se borra, y sobrevive a los ciclos. */
export interface HiloMuerto {
  id: string;
  nombre: string;
  ciclo: number;
  chat: Mensaje[];
  /** la última vez que se habló (minuto absoluto) */
  fechaUltima: number;
  resumen: ResumenDanio | null;
  /** lo mandaste matar tú: se queda como trofeo */
  trofeo?: boolean;
  /** ya le había contado a él lo que vio */
  habiaHablado?: boolean;
  /** ya lo releíste y sacaste una hora (una vez por hilo) */
  releido?: boolean;
  piel?: string;
  pelo?: string;
}

/** El velorio de alguien que mandaste matar: dura cuatro horas. */
export interface Luto {
  id: string;
  nombre: string;
  /** cuándo abre el velorio */
  cuando: number;
  /** cuándo cierra */
  hasta: number;
  fue: boolean;
  /** mandaste un mensaje en lugar de ir */
  mensaje: boolean;
  cerrado: boolean;
}

/** Dónde está una prenda de lencería. */
export type SitioPrenda = 'armario' | 'puesta' | 'piso' | 'cama' | 'buro' | 'bano' | 'guardadaPorEl' | 'bolsa';
export interface Prenda {
  id: string;
  /** id del conjunto (`CONJUNTOS`) */
  conjunto: string;
  lenceria: true;
  /** 0 a 100: sube 4 por minuto puesta sin bañarte, baja 20 con la lavadora */
  mancha: number;
  sitio: SitioPrenda;
  /** el cuarto donde la dejaste (null si está puesta, en el cajón o con él) */
  lugar: string | null;
  humeda: boolean;
  /** se secó tiesa y cambió de color */
  seca: boolean;
  /** minuto en que la dejaste */
  dejadaEn: number;
  /** ya atravesó a la ropa de encima */
  atraveso: boolean;
}

/** Lo que traes en la mochila. */
export interface Mochila {
  arma: boolean;
  balas: number;
  bolsas: number;
  pastillas: number;
}

/** Alguien tirado en un cuarto: herido (hay que rematarlo), dormido con pastillas o muerto. */
export interface Caido {
  /** id de la persona, o 'el' */
  id: string;
  nombre: string;
  estado: 'herido' | 'sedado' | 'muerto';
  lugar: string;
  desde: number;
  /** herido: cuándo se escapa; dormido: cuándo despierta */
  hasta: number;
  /** cuántas bolsas lleva encima (con dos ya no se ve qué es) */
  bolsas: number;
  /** él ya preguntó por estas bolsas */
  preguntado: boolean;
}

/** Alguien atado a la tubería del sótano. Ya no es testigo: es algo de la casa. */
export interface Preso {
  id: string;
  nombre: string;
  desde: number;
  /** hasta cuándo le dura la pastilla */
  duerme: number;
  despierto: boolean;
  cinta: boolean;
  /** hasta qué minuto forcejea (hace ruido) */
  forcejea: number;
  /** 0 a 100: a los 100 se muere */
  hambre: number;
  sed: number;
  /** el último aviso de hambre o sed que viste (60, 85) */
  aviso: number;
  /** el último día en que él preguntó por él */
  pregunto: number;
  reporte: boolean;
}

/** Una bolsa de ropa manchada que dejaste en un cuarto. */
export interface Bulto {
  id: string;
  lugar: string;
  preguntado: boolean;
}

/** Él viene: los segundos que tienes para esconder lo que haya. */
export interface Alerta {
  /** para reiniciar la cuenta en la pantalla */
  id: number;
  lugar: string;
  segundos: number;
}

export interface Sistemas {
  rutinaMods: ModsRutina;
  distracciones: Record<TipoDistraccion, number>;
  /** clave del tramo de él que corría en el minuto anterior */
  tramoClave: string;
  /** estás usando su hueco (con alguien o en el acto mientras él está ocupado) */
  hueco: { desde: number; clave: string; pasado?: boolean } | null;
  enActo: boolean;
  confianza: number;
  intriga: number;
  rabia: number;
  burbujaFija: { color: Animo; hasta: number } | null;
  bateria: number;
  /** dónde dejaste el teléfono cargando (null: lo traes contigo) */
  cargandoEn: string | null;
  telefonoAbierto: boolean;
  chat: Mensaje[];
  encolados: Mensaje[];
  galeria: Foto[];
  fondo: string | null;
  tarjeta: { saldo: number; limite: number; umbral: number; avisado: boolean; ultimoCorte: number };
  boletos: Boleto[];
  efectivo: number;
  /** la cartera de él */
  cartera: { efectivo: number; falta: number; alterada: boolean; donde: 'el' | 'mesa' | 'mano' | 'cajon' | 'abrigo' | 'coche'; nota: boolean };
  /** de quién es la tarjeta que traes (la del otro) */
  tarjetaOtro: string | null;
  ultimoSalario: number;
  deudas: Deuda[];
  puerta: Puerta;
  escondido: string | null;
  /** él viene a tu cuarto: cuenta regresiva de segundos reales (el reloj del juego espera) */
  alerta: Alerta | null;
  /** cuándo fue la última (para no repetirla en cada minuto) */
  ultimaAlerta: number;
  cuerpo: Cuerpo;
  bano: Bano;
  contactos: Contacto[];
  sicario: Sicario;
  muertos: string[];
  rumores: Rumor[];
  flechasVivas: FlechaViva[];
  evidencias: Evidencia[];
  tablero: Tablero;
  planes: PlanCal[];
  compromisos: Compromiso[];
  instanciadas: Instanciada[];
  noche: Noche | null;
  fachada: Fachada | null;
  visita: Visita | null;
  amantes: Record<string, Amante>;
  cola: Evento[];
  resueltos: string[];
  acum: { sospecha: number; quiebre: number; confianza: number; intriga: number };
  situacion: Situacion | null;
  situaciones: Situacion[];
  /** excitación extra para el siguiente momento (dejar que se peleen) */
  bonoExcitacion: number;
  n: number;
  persistir: number;
  senal: Senal;
  prefs: Prefs;
  /** invariantes rotas (para depurar) */
  errores: string[];
  /** el menú de coartadas: por contacto (`favores`, `bloqueado`) y por `contacto:coartada` (`usos`, `recargaHasta`) */
  coartadas: Record<string, CuentaCoartada>;
  cobroPendiente: CobroPendiente | null;
  /** dónde estabas el minuto anterior (para saber cuándo llegas a un lugar) */
  ultimoLugar: string;
  /** cuándo dejaste de estar con alguien (para el «llegaste justo») */
  ultimoActo: number;
  /** hasta qué minuto está pagado el cuarto de hotel */
  cuartoPagado: number;
  /** el final de él en este ciclo (null: sigue la relación) */
  final: FinalEl | null;
  encierro: Encierro | null;
  /** secuelas de los encierros (0 a 5) */
  secuelas: number;
  ultimoEncierro: number;
  hospital: Hospital | null;
  /** qué tan lúcido está (0 a 100): con lucidez alta acierta y observa */
  lucidez: number;
  miedo: number;
  /** lo que carga encima (pesadillas, bajones) */
  carga: number;
  /** cuánto se mete su familia */
  familia: number;
  madreLlave: boolean;
  luto: Luto | null;
  /** en coma o en depresión: con quién tienes una relación nueva sin cerrar el ciclo */
  relacionNueva: string | null;
  /** cuándo toca la siguiente acusación (si está loco) */
  proximaAcusacion: number;
  /** los chats de los que ya no están */
  hilos: HiloMuerto[];
  cuenta: CuentaDanio;
  /** el día en que empezó este ciclo */
  inicioCiclo: number;
  /** la lencería: los conjuntos y dónde quedó cada uno */
  prendas: Prenda[];
  /** tuviste un encuentro hoy y no te has bañado: lo que dejó el otro sigue ahí */
  residuoOtro: { con: string; dia: number } | null;
  /** el chat con cada contacto (por id de contacto); el de él es `chat` */
  chats: Record<string, Mensaje[]>;
  /** cada vez que lo calmas en la visita mientras te ríes por dentro */
  crueldad: number;
  /** ya salió la línea de lástima (a las cinco de crueldad) */
  pobrecito: boolean;
  /** su angustia en el encierro (0 a 100) */
  angustia: number;
  /** la última queja en voz alta (para el globo) */
  quejaTexto: string;
  /** hasta cuándo se le bajó la rabia por darle la razón */
  calmaHasta: number;
  /** cuánto te quiere su mamá (0 a 100) */
  carinoMadre: number;
  /** el último color de su burbuja (para sacudirla y acortar su aura cuando se pone celoso) */
  animoPrevio: Animo;
  /** el arma, las bolsas y las pastillas */
  mochila: Mochila;
  /** los que quedaron tirados: heridos, dormidos, muertos */
  caidos: Caido[];
  /** los que están atados en el sótano */
  presos: Preso[];
  /** bolsas de ropa que dejaste por ahí */
  bultos: Bulto[];
  /** los cuartos con un casquillo en el piso */
  casquillos: string[];
  /** los cuartos con sangre (y si él ya la vio) */
  sangre: { lugar: string; vista: boolean }[];
  /** lo que sospecha el barrio (0 a 100): a los 100 viene la policía */
  barrio: number;
  /** hasta qué minuto anda una patrulla cerca */
  patrulla: number;
  /** el último aviso del barrio (60 o 100) */
  barrioAviso: number;
}

export const PRIORIDAD: Record<TipoEvento, number> = {
  cerrajero: 100,
  confrontacion: 95,
  cruce: 90,
  entrada: 80,
  escenaPago: 70,
  cobro: 65,
  testigo: 60,
  acusacion: 45,
  mensaje: 40,
  rastro: 20,
  ambiente: 10,
  toque: 10,
};

export const puertaFresca = (): Puerta => ({ estado: 'abierta', lugar: null, tocando: false, desde: null, toques: 0, anillo: 0, escalon: 0, mentiras: 0, paciencia: 100, proximoToque: 0, cerrajero: false });

export function sistemasFrescos(): Sistemas {
  return {
    rutinaMods: modsVacios(),
    distracciones: { comprar: 0, favor: 0, llamar: 0, escribir: 0, tarde: 0 },
    tramoClave: '',
    hueco: null,
    enActo: false,
    confianza: 70,
    intriga: 0,
    rabia: 0,
    burbujaFija: null,
    bateria: 100,
    cargandoEn: null,
    telefonoAbierto: false,
    chat: [],
    encolados: [],
    galeria: [],
    fondo: null,
    tarjeta: { saldo: 9000, limite: 15000, umbral: 3000, avisado: false, ultimoCorte: 0 },
    boletos: [],
    efectivo: 600,
    cartera: { efectivo: 2500, falta: 0, alterada: false, donde: 'el', nota: false },
    tarjetaOtro: null,
    ultimoSalario: 0,
    deudas: [],
    puerta: puertaFresca(),
    escondido: null,
    alerta: null,
    ultimaAlerta: -10000,
    cuerpo: { manchas: 0, desnuda: false, errores: [], marcados: false, sudorReal: 0, sudorFalso: 0, cansancio: 0, olorDe: null, vistos: [], temblorHasta: 0, cara: false, adentro: 0 },
    bano: { ducha: false, vapor: 0, hueco: false, entreabierta: false },
    contactos: [],
    sicario: { objetivo: null, plazo: null, precio: 0, pago: null, pagado: 0 },
    muertos: [],
    rumores: [],
    flechasVivas: [],
    evidencias: [],
    tablero: { enfriado: 0, contradicciones: 0, ultimaEvidencia: 0, ultimoDiaEnfriado: 0, confrontado: false, umbral: 0, ultimaPregunta: 0 },
    planes: [],
    compromisos: [],
    instanciadas: [],
    noche: null,
    fachada: null,
    visita: null,
    amantes: {},
    cola: [],
    resueltos: [],
    acum: { sospecha: 0, quiebre: 0, confianza: 0, intriga: 0 },
    situacion: null,
    situaciones: [],
    bonoExcitacion: 0,
    n: 0,
    persistir: 0,
    senal: { entra: 0, entraCon: 'el', impulso: 0, sudor: 0, golpe: 0, queja: 0 },
    prefs: { esquina: 'ad', punto: false, sonido: true },
    errores: [],
    coartadas: {},
    cobroPendiente: null,
    ultimoLugar: 'casa-habitacion',
    ultimoActo: 0,
    cuartoPagado: 0,
    final: null,
    encierro: null,
    secuelas: 0,
    ultimoEncierro: 0,
    hospital: null,
    lucidez: 60,
    miedo: 0,
    carga: 0,
    familia: 0,
    madreLlave: false,
    luto: null,
    relacionNueva: null,
    proximaAcusacion: 0,
    hilos: [],
    cuenta: { vistos: 0, llantos: 0, gritos: 0, gastado: 0, mentiras: 0, seguros: 0, encierros: 0 },
    inicioCiclo: 1,
    prendas: CONJUNTOS.map((c) => ({ id: `l-${c.id}`, conjunto: c.id, lenceria: true, mancha: 0, sitio: 'armario', lugar: null, humeda: false, seca: false, dejadaEn: 0, atraveso: false })),
    residuoOtro: null,
    chats: {},
    crueldad: 0,
    pobrecito: false,
    angustia: 0,
    quejaTexto: '',
    calmaHasta: 0,
    carinoMadre: 60,
    animoPrevio: 'azul',
    mochila: { arma: false, balas: 0, bolsas: 3, pastillas: 0 },
    caidos: [],
    presos: [],
    bultos: [],
    casquillos: [],
    sangre: [],
    barrio: 0,
    patrulla: 0,
    barrioAviso: 0,
  };
}

const esObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Completa una partida guardada: lo que falte (o venga roto) se toma de lo fresco. */
export function normalizarSistemas(raw: Record<string, unknown>): Sistemas {
  const f = sistemasFrescos() as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = { ...f };
  for (const k of Object.keys(f)) {
    const v = raw[k];
    if (v === undefined) continue;
    const base = f[k];
    if (Array.isArray(base)) out[k] = Array.isArray(v) ? v : base;
    else if (esObj(base)) out[k] = esObj(v) ? { ...base, ...v } : base;
    else if (base === null) out[k] = v;
    else out[k] = typeof v === typeof base ? v : base;
  }
  // El teléfono ya no se descarga ni se deja cargando.
  out.bateria = 100;
  out.cargandoEn = null;
  return out as unknown as Sistemas;
}

/* ---------- ayudas comunes ---------- */

export const ahora = (e: Pick<Estado, 'dia' | 'reloj'>): number => e.dia * 1440 + e.reloj;
export const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
export const azar = <T,>(l: readonly T[], rng: Rng = Math.random): T => l[Math.floor(rng() * l.length) % l.length];

/** Un id nuevo y el estado con el contador ya movido. */
export function nuevoId(e: Estado, pre: string): [Estado, string] {
  const n = e.n + 1;
  return [{ ...e, n }, `${pre}${n}`];
}

/** Deja una línea en la nota de abajo y en el registro. */
export function anotar(e: Estado, t: string): Estado {
  return { ...e, ultima: t, log: [t, ...e.log].slice(0, 40) };
}

export interface Deltas {
  sospecha?: number;
  quiebre?: number;
  confianza?: number;
  intriga?: number;
  tierno?: number;
  rabia?: number;
  sat?: number;
}

/** Aplica cambios ya (lo que hace la jugadora). */
export function ajustar(e: Estado, d: Deltas): Estado {
  const s = { ...e };
  if (d.sospecha) s.sospecha = clamp(s.sospecha + d.sospecha);
  if (d.quiebre) s.quiebre = clamp(s.quiebre + d.quiebre);
  if (d.confianza) s.confianza = clamp(s.confianza + d.confianza);
  if (d.intriga) s.intriga = clamp(s.intriga + d.intriga);
  if (d.tierno) s.tierno = clamp(s.tierno + d.tierno);
  if (d.rabia) s.rabia = clamp(s.rabia + d.rabia);
  if (d.sat) {
    s.sat += d.sat;
    s.satCiclo += d.sat;
  }
  return s;
}

/** Suma a la cuenta del daño (para el resumen). */
export const contar = (e: Estado, k: keyof CuentaDanio, n = 1): Estado => ({ ...e, cuenta: { ...e.cuenta, [k]: e.cuenta[k] + n } });

/** Deja los cambios guardados para el paso 9 del tick (lo que pasa solo). */
export function acumular(e: Estado, d: Deltas): Estado {
  const a = { ...e.acum };
  a.sospecha += d.sospecha ?? 0;
  a.quiebre += d.quiebre ?? 0;
  a.confianza += d.confianza ?? 0;
  a.intriga += d.intriga ?? 0;
  return ajustar({ ...e, acum: a }, { tierno: d.tierno, rabia: d.rabia, sat: d.sat });
}

/** Paso 9: suma lo acumulado en el minuto, con sus topes. */
export function aplicarAcumulados(e: Estado): Estado {
  const a = e.acum;
  if (!a.sospecha && !a.quiebre && !a.confianza && !a.intriga) return e;
  return { ...ajustar(e, a), acum: { sospecha: 0, quiebre: 0, confianza: 0, intriga: 0 } };
}

/** Pone una situación en pantalla (o en fila si ya hay una). */
export function ponerSituacion(e: Estado, s: Omit<Situacion, 'id'>): Estado {
  const [x, id] = nuevoId(e, 's');
  const sit: Situacion = { ...s, id };
  if (!x.situacion) return { ...x, situacion: sit };
  if (s.urgente) return { ...x, situacion: sit, situaciones: [x.situacion, ...x.situaciones].slice(0, 8) };
  return { ...x, situaciones: [...x.situaciones, sit].slice(0, 8) };
}

/** Quita la situación actual y saca la siguiente de la fila. */
export function cerrarSituacion(e: Estado): Estado {
  const [sig, ...resto] = e.situaciones;
  return { ...e, situacion: sig ?? null, situaciones: resto };
}
