'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Escenario } from './escenario/escenario-caminar';
import type { Camara, Foco } from './escenario/escenario-caminar';
import type { Burbuja, Figura } from './escenario/escenario-caminar';
import { Momento } from './escenas/escena-momento-intimo';
import type { ResiduoFin } from './escenas/escena-momento-intimo';
import { MapaDeLaCiudad } from './escenario/mapa-de-la-ciudad';
import type { ZonaEnMapa } from './escenario/mapa-de-la-ciudad';
import { ProbadorDeLaChica } from './chica/probador-de-la-chica';
import type { BolitaDatos } from './escenario/bolita-menu-acciones';
import { AJUSTES, accion as accionAjuste } from './ajustes/ajustes';
import type { Efecto } from './animaciones/animacion-abrazo';
import { mostrarGuia, pausarGuias, yaVista } from './ui/guia-tutorial';
import type { PasoGuia } from './ui/guia-tutorial';
import { ETAPAS, LOOK_EL, LOOK_INTERNADO, LOOK_PRESO, T, ZONAS } from './datos/datos-lugares-personas-y-tiempos';
import type { Persona } from './datos/datos-lugares-personas-y-tiempos';
import { gestoDeEl, gestoPorId } from './caras/caras-lista-de-gestos';
import { CHICO_PARADO } from './chico/chico-cuerpo-y-poses';
import type { Gesto } from './caras/caras-lista-de-gestos';
import {
  avanzar,
  dejarPista,
  distante,
  cercaniaVista,
  elAqui,
  elCerca,
  etapaDe,
  fmt,
  fresco,
  hora,
  ir,
  limpiar,
  lugarPorId,
  MIN_POR_SEG,
  percibir,
  lugares,
  nuevoCiclo,
  personas,
  presentes,
  puedeCambiar,
  responder,
  revivir,
  seducir,
  siguientePaso,
  ternura,
  tick,
  tramoEl,
  zonaDe,
} from './reacciones/reacciones-del-mundo';
import type { Aviso, Estado, Limpieza } from './reacciones/reacciones-del-mundo';
import { abrirVisita, lugaresDelMapa, nivelSufrimiento } from './reacciones/encierro';
import { abrirCartera, pedirGym, puedeAscensor, puedeCartera, puedeGym, subirAscensor } from './reacciones/salidas';
import { velorioAbierto } from './reacciones/finales';
import { anchoDe, luzDe, posiciones, puertasDe } from './escenario/escenario-cuartos-medidas';
import { carasAbrazo } from './reacciones/reacciones-caras-abrazo';
import { corazones, invitar, planear, puedeCerrar, seguidor, soltar, terminarConEl, terminarMomento } from './reacciones/reacciones-momento-a-solas';
import type { Final, MamadaResultado, Plan, Reaccion, Resultado } from './reacciones/reacciones-momento-a-solas';
import { useGuardado } from './guardado/guardado-partida';
// El motor de los sistemas se engancha al importar este archivo.
import { elegirOpcion } from './reacciones/motor-tick';
import { PanelPuerta, PanelSituacion } from './ui/sistemas-hud';
import { PanelYaViene } from './ui/panel-ya-viene';
import { EscenaBano } from './ui/bano-dibujado';
import { planSeguir, seguirCon } from './reacciones/te-cacha';
import { BurbujaEl, Medallon } from './ui/medallon';
import { BotonLlamarYa, BotonTelefono, Telefono } from './ui/telefono/telefono';
import type { AppId } from './datos/textos-telefono-iphone';
import { echarSeguro, puedeSeguro, quitarSeguro } from './reacciones/puerta';
import { corregir, marcarEncuentro, situacionVestir, tieneEspejo } from './reacciones/cuerpo';
import { conjuntoDe, enArmario, lavar, marcarResiduo, puesta, quitarLenceria, recogerTodo, sinBano, situacionLenceria, tiradasAqui } from './reacciones/lenceria';
import { metaDelMomento } from './reacciones/coartadas';
import { verActo } from './reacciones/contactos';
import { arrastrar, atar, bultosAqui, caidosAqui, casquilloAqui, darAPreso, disparar, elTirado, embolsar, limpiarSangre, pedirSoltar, presosAqui, puedeDisparar, puedeSedar, quitarCinta, rastrosArma, recogerCasquillo, rematar, resumenMochila, sacarBolsas, sacarCuerpo, sangreAqui, sedar, taparBoca } from './reacciones/arma-y-sotano';
import { ETIQUETA } from './datos/textos-arma-y-sotano';
import { irEnTaxi } from './reacciones/taxi';
import type { Fuente } from './reacciones/sistemas-estado';
import { despuesDelMomento, probLlamada, rastrosEncuentro, temblando } from './reacciones/encuentro-extra';
import { LLAMADA_ACTO } from './datos/textos-encuentro';
import type { ExtraMomento } from './reacciones/encuentro-extra';
import { CON_EL, FIN_TOAST } from './datos/textos-pantalla-sistemas';
import { usePersistentState } from '@/lib/use-persistent-state';
import { cn } from '@/lib/cn';
import styles from './juego-principal.module.css';

/**
 * El paseo: la pantalla principal. Ella camina con el dedo por los cuartos vistos de lado y
 * abajo dice quién está cerca y qué puedes hacer. Une el escenario, la invitación, el momento
 * a solas, el resultado, el mapa, los avisos de él, el menú, la guía y el guardado en la nube.
 * Usa la misma partida que «El mundo»: se sigue donde te quedaste.
 */

const CLAVE = 'a-sus-espaldas-mundo-v1';

/** Cara de cada quien según cómo es. */
/** Lo que dice Daniel cuando a alguien con quien ella ya estuvo se le para al verla pasar. */
const FRASES_BULTO: readonly ((n: string) => string)[] = [
  (n) => `¿Y a ${n} qué le pasa contigo?`,
  (n) => `¿Por qué ${n} se pone así cuando pasas?`,
  (n) => `${n} no te quita los ojos de encima…`,
  (n) => `¿Qué hay entre tú y ${n}?`,
];

const GESTO_OTRO: Record<Persona['rasgo'], string> = { timido: 'timido', ingenuo: 'embobado', culpa: 'dudoso', miedo: 'ansiosootro' };

const TITULO_AVISO: Record<Aviso['tipo'], string> = {
  mensaje: '📱 Te escribe',
  busca: '👣 Te está buscando',
  sorpresa: '🎁 Una sorpresa',
  descubierto: '💔 Te descubrió',
  nota: '📝 Nota',
};

const TITULO_FINAL: Record<Final, string> = { completo: 'Nadie se enteró', parado: 'Por poco', visto: 'Te vio' };


const GUIA_INICIO: readonly PasoGuia[] = [
  {
    el: '[data-tour="escena"]',
    titulo: 'Camina con el dedo',
    texto: 'Toca la pantalla o deja el dedo donde quieras ir, y ella camina hacia allá. En las orillas están las puertas.',
  },
  {
    el: '[data-tour="quien"]',
    titulo: 'Quién está cerca',
    texto: 'Cuando llegas junto a alguien, aquí sale su nombre. Los corazones sobre su cabeza dicen qué tan fácil te diría que sí.',
  },
  {
    el: '[data-tour="acciones"]',
    titulo: 'Qué puedes hacer',
    texto: 'Aquí están las cosas sueltas: ir a otro lugar, esperar o limpiar rastros. Cuando llegues junto a alguien sale una bolita sobre su cabeza con lo que puedes hacerle.',
  },
  {
    el: '[data-tour="reloj"]',
    titulo: 'El reloj',
    texto: 'El tiempo corre despacio: cuatro segundos son un minuto del juego. Él sigue su rutina: a ciertas horas está en casa, en el trabajo o en el gym.',
  },
  {
    el: '[data-tour="menu"]',
    titulo: 'Menú',
    texto: 'Aquí ves dónde está él, el mapa, cómo guardar tu partida y esta guía otra vez.',
  },
];

type Acc = 'conversar' | 'indirecta' | 'mostrarte';

interface Accion {
  id: string;
  ico: string;
  texto: string;
  /** nombre corto para el botón de abajo */
  corto: string;
  hacer: () => void;
  rosa?: boolean;
  off?: boolean;
  tour?: string;
  /** va en la bolita de la persona que tienes cerca, no abajo */
  bolita?: boolean;
}

/** El momento que está pasando: con quién y lo que se decidió al cerrar la puerta. */
interface EnCurso {
  /** null: es con él */
  con: Persona | null;
  plan: Plan;
  etapa: number;
  sospecha: number;
  /** con él: el otro con quien estuviste hoy sin bañarte (se le nota) */
  residuo?: { nombre: string; look: Persona['look'] } | null;
}

/** id, icono, texto y nombre corto de una acción, sacados de `ajustes.json` → `acciones`. */
const txt = (id: string, vars: Record<string, string | number> = {}) => {
  const a = accionAjuste(id, vars);
  return { id, ico: a.ico, texto: a.texto, corto: a.corto };
};

const gesto = (id: string): Gesto => gestoPorId(id) ?? (gestoPorId('neutra') as Gesto);
/** Ojos cerrados: dormido con pastillas o muerto. */
const OJOS_CERRADOS = (): Gesto => ({ ...gesto('cansado'), id: 'ojosCerrados', abre: 0.02, open: 0.06 });

/** Su cara encerrado: cada encierro más roto; sedado, con los ojos a media asta. */
const CARA_PRESO: readonly (readonly string[])[] = [
  ['suplica', 'ansioso', 'tenso'],
  ['lloriqueo', 'suplica', 'ojeroso'],
  ['devastado', 'llanto', 'sollozo'],
  ['ausente', 'vacio', 'derrumbado'],
];
function gestoEncerrado(e: Estado, vuelta: number): Gesto {
  const enc = e.encierro;
  const n = nivelSufrimiento(e);
  if (enc?.dosis === 'sedar') return { ...gesto('cansado'), id: 'sedado', abre: 0.25, forma: 3, k: -0.2, open: 0.12, extras: ['ojeras', 'palido'] };
  if (enc?.dosis === 'alterar') return { ...gesto(n >= 2 ? 'histerico' : 'confundido'), id: 'alterado', abre: 1.45, mx: vuelta % 2 ? 0.6 : -0.6 };
  const l = CARA_PRESO[n];
  return gesto(l[vuelta % l.length]);
}

/** Lo que cabe en un globo: frases completas hasta unas 96 letras. */
function paraGlobo(t: string, max = 96): string {
  const limpio = t.trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max);
  const fin = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('? '), corte.lastIndexOf('! '), corte.lastIndexOf('» '));
  if (fin > 24) return corte.slice(0, fin + 1).trim();
  return `${corte.slice(0, max - 1).trimEnd()}…`;
}

function zonaNombre(z: string, ciclo: number): string {
  if (ZONAS[z]) return ZONAS[z];
  if (z.startsWith('casa-')) {
    const p = personas(ciclo).find((x) => `casa-${x.id}` === z);
    return p ? `Casa de ${p.nombre}` : 'Otra casa';
  }
  return z;
}

/** Cada vez de más que terminó él suma a tu satisfacción. */
function conVeces<R extends { estado: Estado; ganado: number }>(r: R, veces: number): R {
  const extra = Math.max(0, veces - 1) * 4;
  if (!extra) return r;
  return { ...r, ganado: r.ganado + extra, estado: { ...r.estado, sat: Math.min(100, r.estado.sat + extra) } };
}

export default function Paseo() {
  const [e, setE, listo] = usePersistentState<Estado>(CLAVE, fresco, revivir);
  const eRef = useRef(e);
  eRef.current = e;
  const guardado = useGuardado(e, setE, listo);

  const [entrada, setEntrada] = useState<'izq' | 'der' | 'centro'>('centro');
  const [cerca, setCerca] = useState<string | null>(null);
  // El título del aviso del final cuando pasó algo que lo cambia (te oyó por teléfono).
  const [tituloFin, setTituloFin] = useState<string | null>(null);
  const [ropaN, setRopaN] = useState(0);
  const [burbuja, setBurbuja] = useState<Burbuja | null>(null);
  const burbujaN = useRef(0);
  const [desde, setDesde] = useState<number | null>(null);
  const [mapa, setMapa] = useState(false);
  /** ventana para probar gestos, poses y acciones de ella */
  const [probador, setProbador] = useState(false);
  const [menu, setMenu] = useState(false);
  // El baño dibujado (regadera, pestillo, espejo y lavarte ahí abajo).
  const [banoAbierto, setBanoAbierto] = useState(false);
  const [pausa, setPausa] = useState(false);
  const [enCurso, setEnCurso] = useState<EnCurso | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  /** el resultado es del acto con él */
  const [resultadoEl, setResultadoEl] = useState(false);
  const [correo, setCorreo] = useState('');
  const [confirmarCiclo, setConfirmarCiclo] = useState(false);
  const [efecto, setEfecto] = useState<Efecto | null>(null);
  const efectoN = useRef(0);
  /** mientras dura el abrazo no se puede hacer otra cosa */
  const [abrazando, setAbrazando] = useState(false);
  const [puedeFs, setPuedeFs] = useState(false);
  /** el teléfono abierto (y con qué app, si se abre directo en una) */
  const [tel, setTel] = useState(false);
  const [telApp, setTelApp] = useState<AppId | undefined>(undefined);
  const [telSub, setTelSub] = useState<string | undefined>(undefined);
  const abrirTel = (app?: AppId, sub?: string) => {
    setTelApp(app);
    setTelSub(sub);
    setTel(true);
  };
  const [fs, setFs] = useState(false);
  /** dónde está ella en el cuarto y la capa donde se dibuja el acto (en el mismo cuarto) */
  const xElla = useRef(0);
  // Dónde quedó tirado cada quien: donde estaba cuando cayó (junto a ella).
  const xTirado = useRef<Record<string, { lugar: string; x: number }>>({});
  const caeAqui = (id: string) => {
    xTirado.current[id] = { lugar: eRef.current.lugar, x: xElla.current + 24 };
  };
  const [capaActo, setCapaActo] = useState<SVGGElement | null>(null);
  // dónde empieza el panel del acto: el cuarto sube para que la pareja no quede debajo
  const [tapaActo, setTapaActo] = useState<number | null>(null);
  // la cámara del cuarto, para que las burbujas del acto queden sobre las cabezas
  const camaraActo = useRef<Camara | null>(null);
  const focoActo = useRef<Foco | null>(null);
  /** sube cuando él (Daniel) llega al cuarto mientras estás con otro: entra */
  const [llegaEl, setLlegaEl] = useState(0);

  /** Aplica una jugada sobre el estado más reciente y devuelve cómo quedó. */
  const hacer = (f: (s: Estado) => Estado): Estado => {
    const s = f(eRef.current);
    eRef.current = s;
    setE(s);
    return s;
  };

  // Si quedó a medias una escena de «El mundo», se termina sola para poder seguir aquí.
  useEffect(() => {
    if (!listo || !e.escena) return;
    setE((s) => {
      let x = s;
      for (let i = 0; x.escena && i < 30; i++) x = siguientePaso(x);
      return x;
    });
  }, [listo, e.escena, setE]);

  // El reloj: cuatro segundos reales son un minuto del juego, también durante el acto (que pasa en
  // el mismo cuarto): él sigue su rutina, escribe y toca la puerta. Solo se detiene en pausa.
  const quieto = pausa || probador;
  const ritmo = MIN_POR_SEG;
  useEffect(() => {
    if (!listo || quieto) return;
    setE((s) => ({ ...s, ultimo: Date.now() }));
    const id = window.setInterval(() => {
      if (!document.hidden) setE((s) => tick(s, Date.now(), ritmo));
    }, 1000);
    const alVolver = () => {
      if (!document.hidden) setE((s) => ({ ...s, ultimo: Date.now() }));
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [listo, quieto, ritmo, setE]);

  // Pantalla completa del navegador, si el aparato la permite.
  useEffect(() => {
    setPuedeFs(typeof document !== 'undefined' && !!document.fullscreenEnabled);
    const alCambiar = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', alCambiar);
    return () => document.removeEventListener('fullscreenchange', alCambiar);
  }, []);
  const pantallaCompleta = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  // La nota de abajo se muestra unos segundos y luego se va sola, para no tapar nada.
  const [notaViva, setNotaViva] = useState(true);
  useEffect(() => {
    setNotaViva(true);
    const id = window.setTimeout(() => setNotaViva(false), 6000);
    return () => window.clearTimeout(id);
  }, [e.ultima]);

  // Los globos se van solos.
  useEffect(() => {
    if (!burbuja) return;
    const id = window.setTimeout(() => setBurbuja(null), 4800);
    return () => window.clearTimeout(id);
  }, [burbuja]);

  const decir = (id: string, texto: string) => {
    burbujaN.current += 1;
    setBurbuja({ id, texto: paraGlobo(texto), n: burbujaN.current });
  };

  // Si pasa junto a alguien con el pelo revuelto, lo nota (una vez por persona hasta que se bañe).
  useEffect(() => {
    if (!cerca || cerca.includes(':') || !e.rastros.despeinada || (e.notaron ?? []).includes(cerca)) return;
    const quien = cerca === 'el' ? undefined : personas(e.ciclo).find((p) => p.id === cerca);
    const r = percibir(e, cerca, quien);
    if (!r) return;
    setE(r.estado);
    decir(cerca, r.frase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cerca]);

  /* ---------- lo que hay en pantalla ---------- */

  const et = etapaDe(e);
  const el = tramoEl(e);
  // En el mapa también la cárcel y el psiquiátrico (siempre), y el velorio mientras está abierto.
  const velorio = velorioAbierto(e);
  const todos = useMemo(() => lugaresDelMapa(e), [e.ciclo, e.final, velorio]); // eslint-disable-line react-hooks/exhaustive-deps
  const zonas = useMemo(() => [...new Set(todos.map((l) => l.zona))], [todos]);
  const lugarAct = lugarPorId(e.ciclo, e.lugar);
  // Si sales del baño (o te mueven), el baño dibujado se cierra solo.
  useEffect(() => {
    if (lugarAct.escena !== 'bano') setBanoAbierto(false);
  }, [lugarAct.escena]);
  const lugarEl = lugarPorId(e.ciclo, el.lugar);
  const ancho = anchoDe(lugarAct.escena);
  const luz = luzDe(e.reloj);
  const puertas = puertasDe(todos, lugarAct);
  // Por cuál puerta entraría él: la que da hacia donde estaba antes; si venía de fuera, la de salir.
  const puertaDeEl = (() => {
    const zona = todos.filter((l) => l.zona === lugarAct.zona);
    const antes = tramoEl({ ...e, reloj: (e.reloj + 1435) % 1440 }).lugar;
    const iA = zona.findIndex((l) => l.id === antes), iY = zona.findIndex((l) => l.id === lugarAct.id);
    const izq = iA >= 0 && iY >= 0 && iA !== iY ? iA < iY : puertas.izq.tipo === 'salida' || puertas.der.tipo !== 'salida';
    return izq ? 37 : ancho - 37;
  })();
  // herido en el piso ya no está de pie: se dibuja tirado
  const aquiEl = elAqui(e) && !elTirado(e);
  const sigue = seguidor(e);
  const aqui = presentes(e).filter(({ p }) => p.id !== e.pendiente);
  const xs = posiciones(
    aqui.map(({ p }) => p.id),
    ancho,
    aquiEl,
  );
  // Su cara cambia cada 20 minutos del juego. El azar sale del reloj para que el servidor y el
  // teléfono dibujen la misma cara al abrir la página.
  const tramo20 = Math.floor(e.reloj / 20) + e.dia * 72;
  const gestoEl = useMemo(() => gestoDeEl(et, e.sospecha, () => ((tramo20 * 9301 + 49297) % 233280) / 233280), [et, tramo20, Math.round(e.sospecha / 12)]); // eslint-disable-line react-hooks/exhaustive-deps
  // Encerrado no piensa en abrazarte: lo que trae en la cabeza es su última queja.
  const piensa = aquiEl && e.encierro?.dentro && e.lugar === e.encierro.tipo ? e.quejaTexto || el.hace : fmt(T.piensa[et][Math.floor(e.reloj / 45) % T.piensa[et].length], e);
  const puedeCerrarAhora = puedeCerrar(e);
  const personaCerca = cerca && cerca !== 'el' ? (aqui.find(({ p }) => p.id === cerca) ?? null) : null;
  const juntoAEl = cerca === 'el' && aquiEl;

  // Si pasa junto a alguien con quien ya estuvo, a él se le para. Si Daniel está en el cuarto, lo
  // nota: lo dice, la mira con recelo y le sube la sospecha (una vez por persona en cada cuarto).
  const yaReacciono = useRef<Set<string>>(new Set());
  const [elCeloso, setElCeloso] = useState(false);
  useEffect(() => {
    yaReacciono.current = new Set();
  }, [e.lugar]);
  const conQuienEstuvo = cerca && cerca !== 'el' && (e.veces[cerca] ?? 0) > 0 ? cerca : null;
  useEffect(() => {
    if (!conQuienEstuvo || !aquiEl || yaReacciono.current.has(conQuienEstuvo)) return;
    yaReacciono.current.add(conQuienEstuvo);
    const nombre = personas(e.ciclo).find((p) => p.id === conQuienEstuvo)?.nombre ?? 'ese';
    const frase = FRASES_BULTO[Math.floor(Math.random() * FRASES_BULTO.length)](nombre);
    const a = window.setTimeout(() => {
      hacer((st) => cercaniaVista(st, 1, 0, true));
      setElCeloso(true);
      decir('el', frase);
    }, 900);
    const b = window.setTimeout(() => setElCeloso(false), 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conQuienEstuvo, aquiEl]);
  const bloqueado = mapa || probador || menu || banoAbierto || tel || !!e.aviso || !!e.situacion || e.puerta.tocando || !!enCurso || abrazando;
  // Los botones de abajo siguen vivos durante el acto (el seguro, esperar…): solo se apagan con un panel encima.
  const dockApagado = mapa || probador || menu || banoAbierto || tel || !!e.aviso || !!e.situacion || e.puerta.tocando || abrazando;

  // Si él llega al cuarto mientras estás con otro (y no hay seguro), entra: no hay reloj que lo decida.
  const elEntraAqui = !!enCurso?.con && aquiEl && !(e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar);
  useEffect(() => {
    if (elEntraAqui) setLlegaEl((n) => n + 1);
  }, [elEntraAqui]);

  // Cómo terminó: una tarjeta chica que se va sola (no detiene el juego).
  useEffect(() => {
    if (!resultado) return;
    const id = window.setTimeout(() => setResultado(null), 6500);
    return () => window.clearTimeout(id);
  }, [resultado]);

  const gente: Figura[] = aqui.map(({ p }) => {
    const n = corazones(e, p);
    // con quien ya estuvo: al tenerla cerca se le para (se le marca en el pantalón)
    const excitado = conQuienEstuvo === p.id;
    return {
      id: p.id,
      nombre: p.nombre,
      x: xs[p.id],
      look: p.look,
      g: gesto(excitado || n >= 4 ? 'embobado' : GESTO_OTRO[p.rasgo]),
      corazones: n,
      pose: excitado ? { ...CHICO_PARADO, ereccion: 1 } : undefined,
    };
  });
  // Encerrado: en la cárcel agarrado a las rejas; en el psiquiátrico con la camisa de fuerza.
  const encerradoAqui = aquiEl && !!e.encierro?.dentro && e.lugar === e.encierro.tipo;
  if (encerradoAqui && e.encierro) {
    const preso = e.encierro.tipo === 'carcel';
    const sedado = e.encierro.dosis === 'sedar';
    gente.unshift({
      id: 'el',
      nombre: e.nombre,
      // Cerca de la entrada, para que lo veas en cuanto llegas.
      x: Math.round(ancho * (preso ? 0.31 : 0.33)),
      look: preso ? LOOK_PRESO : LOOK_INTERNADO,
      g: gestoEncerrado(e, tramo20),
      corazones: null,
      esEl: true,
      encierro: preso ? 'carcel' : 'camisa',
      pose: preso ? { ...CHICO_PARADO, izq: [150, -40], der: [150, -40] } : { ...CHICO_PARADO, izq: [6, -115], der: [6, -115], cab: sedado ? 16 : 6, inc: sedado ? 4 : 0 },
    });
  } else if (aquiEl) gente.unshift({ id: 'el', nombre: e.nombre, x: xs.el, look: LOOK_EL, g: elCeloso ? gesto('receloso') : gestoEl, corazones: null, esEl: true });

  // Lo que quedó en el cuarto: tirados, atados, bolsas. Son cosas del cuarto, no gente con quien hablar.
  const lookDe = (id: string) => (id === 'el' ? LOOK_EL : (personas(e.ciclo).find((p) => p.id === id)?.look ?? LOOK_EL));
  caidosAqui(e).forEach((c, i) => {
    const enBolsas = c.estado === 'muerto' && c.bolsas >= 2;
    gente.push({
      id: `caido:${c.id}`,
      nombre: (enBolsas ? ETIQUETA.bolsas : ETIQUETA[c.estado]).replaceAll('{p}', c.nombre),
      x: Math.max(120, Math.min(ancho - 120, xTirado.current[c.id]?.lugar === c.lugar ? xTirado.current[c.id].x : Math.round(ancho * (0.46 + 0.16 * i)))),
      look: lookDe(c.id),
      g: c.estado === 'herido' ? gesto('suplica') : OJOS_CERRADOS(),
      corazones: null,
      tirado: enBolsas ? 'bolsas' : 'piso',
      sangre: c.estado !== 'sedado',
      quieto: c.estado === 'muerto',
    });
  });
  presosAqui(e).forEach((p, i) => {
    const debil = Math.max(p.hambre, p.sed);
    gente.push({
      id: `preso:${p.id}`,
      nombre: ETIQUETA.atado.replaceAll('{p}', p.nombre),
      x: Math.round(ancho * (0.36 + 0.1 * i)),
      look: lookDe(p.id),
      g: !p.despierto ? OJOS_CERRADOS() : debil >= 60 ? gesto('derrumbado') : gesto(p.cinta ? 'suplica' : 'llanto'),
      corazones: null,
      tirado: 'atado',
      cinta: p.cinta,
      pose: { ...CHICO_PARADO, cab: !p.despierto || debil >= 60 ? 18 : 4, inc: debil >= 60 ? 4 : 0 },
    });
  });
  bultosAqui(e).forEach((b, i) => gente.push({ id: `bulto:${b.id}`, nombre: ETIQUETA.ropa, x: Math.round(ancho * (0.7 - 0.08 * i)), look: LOOK_EL, g: gesto('neutra'), corazones: null, tirado: 'ropa' }));

  // Encerrado, se queja en voz alta: globo encima de él cada vez que suelta una.
  const quejas = e.senal.queja;
  useEffect(() => {
    if (encerradoAqui && e.quejaTexto) decir('el', e.quejaTexto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quejas]);

  const caraElla = juntoAEl
    ? 'dulce'
    : personaCerca
      ? corazones(e, personaCerca.p) >= 3
        ? 'seduccion'
        : 'calculadora'
      : sigue
        ? 'burla'
        : 'neutra';

  /* ---------- guías ---------- */

  useEffect(() => {
    if (!listo || yaVista('paseo-inicio')) return;
    const id = window.setTimeout(() => mostrarGuia(GUIA_INICIO, { id: 'paseo-inicio' }), 700);
    return () => window.clearTimeout(id);
  }, [listo]);

  const sigueId = sigue?.id ?? null;
  // Con él a punto de entrar o a media escena, ninguna guía se pone encima.
  const sinGuias = !!enCurso || !!e.alerta;
  useEffect(() => pausarGuias(sinGuias), [sinGuias]);
  useEffect(() => {
    if (!sigueId || puedeCerrarAhora || yaVista('paseo-sigue')) return;
    const nombre = seguidor(eRef.current)?.nombre ?? 'Él';
    const id = window.setTimeout(
      () =>
        mostrarGuia(
          [
            {
              el: '[data-tour="quien"]',
              titulo: 'Te sigue',
              texto: `${nombre} va contigo a donde camines. Llévalo a un lugar con 🔒 donde él no esté y ahí cierras la puerta.`,
            },
          ],
          { id: 'paseo-sigue' },
        ),
      900,
    );
    return () => window.clearTimeout(id);
  }, [sigueId, puedeCerrarAhora]);

  useEffect(() => {
    if (!puedeCerrarAhora || enCurso || yaVista('paseo-cerrar')) return;
    const id = window.setTimeout(
      () =>
        mostrarGuia(
          [
            {
              el: '[data-tour="cerrar"]',
              titulo: 'Cierra la puerta',
              texto: 'Aquí nadie los ve y él no está. Tócalo para quedarte a solas. Si él llega, tú decides qué pasa.',
            },
          ],
          { id: 'paseo-cerrar' },
        ),
      500,
    );
    return () => window.clearTimeout(id);
  }, [puedeCerrarAhora, enCurso]);

  const verGuia = () => {
    setMenu(false);
    window.setTimeout(() => mostrarGuia(GUIA_INICIO), 250);
  };

  /* ---------- jugadas ---------- */

  const hablar = (p: Persona, acc: Acc) => {
    const s = hacer((x) => seducir(x, p, acc));
    decir(p.id, s.ultima);
  };

  const invitarA = (p: Persona) => {
    const x0 = xs[p.id] ?? null;
    const s = hacer((x) => invitar(x, p));
    const si = s.pendiente === p.id;
    if (si) setDesde(x0);
    decir(si ? 'sigue' : p.id, s.ultima);
    guardado.registrar('invitar', { con: p.id, si, lugar: s.lugar });
  };

  const despedir = () => {
    hacer(soltar);
    setDesde(null);
  };

  /** Ser tierna con él: ella lo abraza (animación) y su cara muestra lo que siente. */
  const serTierna = () => {
    const antes = eRef.current;
    const c = carasAbrazo(antes.sospecha, antes.quiebre);
    const s = hacer(ternura);
    efectoN.current += 1;
    setAbrazando(true);
    setBurbuja(null);
    setEfecto({ tipo: 'abrazo', con: 'el', n: efectoN.current, gestos: { antes: gesto(c.antes), durante: gesto(c.durante), despues: gesto(c.despues) } });
    // Lo que dice sale cuando ya lo está abrazando.
    window.setTimeout(() => decir('el', s.ultima.split(' (')[0]), 1300);
    // Por si algo falla, el juego nunca se queda bloqueado.
    window.setTimeout(() => setAbrazando(false), 9000);
  };

  const serFria = () => {
    hacer(distante);
    decir('ella', 'Estoy cansada.');
  };

  const limpiarYa = (que: Limpieza) => {
    hacer((s) => limpiar(s, que));
  };

  // La lencería que traes: se ve en los lugares privados (afuera va debajo de la ropa).
  const traesPuesta = puesta(e);
  const traesId = traesPuesta?.id ?? null;
  useEffect(() => {
    setRopaN((n) => n + 1);
  }, [traesId]);
  const ropaVista: 'normal' | 'lenceria' = traesPuesta && lugarAct.privado && !e.cuerpo.desnuda ? 'lenceria' : 'normal';
  const lenceriaVista = traesPuesta ? { color: conjuntoDe(traesPuesta).color, encaje: conjuntoDe(traesPuesta).encaje, mancha: traesPuesta.mancha, seca: traesPuesta.seca } : null;
  const tiradasVista = tiradasAqui(e).map((p) => ({ id: p.id, color: conjuntoDe(p).color, mancha: p.mancha, humeda: p.humeda, seca: p.seca, sitio: p.sitio }));

  /** Ella llegó a una orilla: pasa al cuarto de al lado o sale a la calle (el mapa). */
  const alPuerta = (lado: 'izq' | 'der') => {
    const s = eRef.current;
    const pu = puertasDe(lugares(s.ciclo), lugarPorId(s.ciclo, s.lugar));
    const d = lado === 'izq' ? pu.izq : pu.der;
    setBurbuja(null);
    if (d.tipo === 'salida') {
      setMapa(true);
      return;
    }
    setEntrada(lado === 'izq' ? 'der' : 'izq');
    setDesde(null);
    hacer((x) => ir(x, d.id));
  };

  /** Ir a un lugar desde el mapa. */
  const irA = (id: string) => {
    const s = eRef.current;
    const pu = puertasDe(lugares(s.ciclo), lugarPorId(s.ciclo, id));
    setEntrada(pu.izq.tipo === 'salida' ? 'izq' : 'centro');
    setDesde(null);
    setBurbuja(null);
    setMapa(false);
    hacer((x) => ir(x, id));
  };

  /** Irte desde el teléfono (app Taxi): caminando o en taxi pagado. Cierra el teléfono. */
  const viajar = (id: string, taxi: Fuente | null) => {
    const s = eRef.current;
    const pu = puertasDe(lugares(s.ciclo), lugarPorId(s.ciclo, id));
    setEntrada(pu.izq.tipo === 'salida' ? 'izq' : 'centro');
    setDesde(null);
    setBurbuja(null);
    setMapa(false);
    setTel(false);
    hacer((x) => (taxi ? irEnTaxi(x, id, taxi) : ir(x, id)));
  };

  const cerrarPuerta = () => {
    const s = eRef.current;
    const p = seguidor(s);
    if (!p || !puedeCerrar(s)) return;
    const conSeguro = s.puerta.estado === 'seguro' && s.puerta.lugar === s.lugar;
    // Con el seguro echado no entra: toca (la puerta lo maneja).
    const plan = conSeguro ? { ...planear(s), entra: false } : planear(s);
    setBurbuja(null);
    hacer((x) => ({ ...x, enActo: true }));
    setEnCurso({ con: p, plan, etapa: etapaDe(s), sospecha: s.sospecha });
    guardado.registrar('cerrar', { con: p.id, lugar: s.lugar, entra: plan.entra, cerca: plan.cerca });
  };

  /** Bajarle el pantalón: ahí mismo, aunque haya gente o esté Daniel. */
  const hacerloAqui = (p: Persona) => {
    const s = eRef.current;
    if (enCurso) return;
    const testigos = presentes(s).filter(({ p: q }) => q.id !== p.id).length;
    const plan: Plan = elAqui(s)
      ? // Daniel está aquí: los ve en cuanto empiezan
        { entra: true, en: 4, cerca: true, publico: true, testigos }
      : { ...planear(s), publico: true, testigos };
    setBurbuja(null);
    hacer((x) => ({ ...x, enActo: true }));
    setEnCurso({ con: p, plan, etapa: etapaDe(s), sospecha: s.sospecha });
    guardado.registrar('aqui-mismo', { con: p.id, lugar: s.lugar, testigos, el: elAqui(s) });
  };

  /** ¡Ya viene! y tú no paras: sigues con el otro. Sin seguro, entra a media; con seguro, toca. */
  const seguirAunqueVenga = (ya: boolean) => {
    const s = eRef.current;
    const p = seguidor(s);
    if (!p || enCurso || !s.alerta) return;
    const plan = planSeguir(s, ya);
    setBurbuja(null);
    hacer((x) => ({ ...seguirCon(x), enActo: true }));
    setEnCurso({ con: p, plan, etapa: etapaDe(s), sospecha: s.sospecha });
    guardado.registrar('seguir-ya-viene', { con: p.id, lugar: s.lugar, seguro: !plan.entra, ya });
  };

  /** Con él: se lo lleva a la cama. Si hoy estuviste con otro y no te bañaste, se le va a notar. */
  const conEl = () => {
    const s = eRef.current;
    if (enCurso) return;
    const otroId = sinBano(s) ? s.residuoOtro?.con : null;
    const otro = otroId ? personas(s.ciclo).find((p) => p.id === otroId) : undefined;
    setBurbuja(null);
    hacer((x) => ({ ...x, enActo: true }));
    setEnCurso({ con: null, plan: { entra: false, en: 0, cerca: false }, etapa: etapaDe(s), sospecha: s.sospecha, residuo: otro ? { nombre: otro.nombre, look: otro.look } : null });
    guardado.registrar('con-el', { lugar: s.lugar, rastro: !!otro });
  };

  const alTerminar = (final: Final, alcanzado: number, reaccion?: Reaccion, mamada?: MamadaResultado, segundos = 0, residuo?: ResiduoFin, veces = 0, vecesElla = 0, extra?: ExtraMomento) => {
    const m = enCurso;
    if (!m) return;
    if (!m.con) {
      const r0 = terminarConEl(eRef.current, final, alcanzado, segundos, residuo, m.residuo?.nombre ?? '');
      const r = conVeces(r0, veces);
      const s: Estado = { ...r.estado, enActo: false };
      eRef.current = s;
      setE(s);
      setEnCurso(null);
      setResultado(r);
      setResultadoEl(true);
      setDesde(null);
      guardado.registrar('momento-el', { final, alcanzado: Math.round(alcanzado), segundos: Math.round(segundos), visto: !!residuo?.visto, respuestas: residuo?.respuestas.join(',') ?? '' });
      guardado.guardarYa(s);
      return;
    }
    const con = m.con;
    let r = conVeces(terminarMomento(eRef.current, con, m.plan, final, alcanzado, Math.random, reaccion, mamada, segundos), veces);
    // Si te oyó por teléfono, ya no es «nadie se enteró».
    const oyo = extra?.llamada?.contesto ? extra.llamada.oyo : 0;
    setTituloFin(oyo >= 2 ? LLAMADA_ACTO.tituloOyoMucho : oyo === 1 ? LLAMADA_ACTO.tituloOyo : null);
    if (oyo > 0) r = { ...r, frase: (oyo >= 2 ? LLAMADA_ACTO.fraseOyoMucho : LLAMADA_ACTO.fraseOyo).replaceAll('{n}', eRef.current.nombre) };
    let s: Estado = { ...r.estado, enActo: false };
    // Ahí mismo: los que miraban lo van a contar.
    if (m.plan.publico && m.plan.testigos) {
      s = cercaniaVista(s, 2, m.plan.testigos, false);
      for (const { p: q } of presentes(s).filter(({ p: x }) => x.id !== con.id)) s = verActo(s, { quien: q.id, nombre: q.nombre, acto: 'cogiendo', con: con.id, lugar: s.lugar });
    }
    // Si sí pasó algo: te deja marcas, el rastro de él (para el acto con Daniel) y la meta de la coartada.
    if (final !== 'visto' || alcanzado >= 30) {
      s = marcarEncuentro(s, con.id);
      s = marcarResiduo(s, con.id);
      s = metaDelMomento(s, con.id, Math.max(veces, mamada?.orgasmos ?? 0, final === 'completo' ? 1 : 0));
      // Quedaste sin ropa: ¿cómo te vistes?
      if (final !== 'visto') s = situacionVestir(s, true);
      // Te viniste en tu cama: lo que soltaste deja la mancha en las sábanas.
      if (vecesElla > 0 && s.lugar === 'casa-habitacion') s = { ...s, rastros: { ...s.rastros, sabanas: true } };
    }
    // Lo que te dejó en el cuerpo, cómo te tiemblan las piernas y lo que pasó con la llamada de él.
    if (extra) s = despuesDelMomento(s, extra, con.id);
    eRef.current = s;
    setE(s);
    setEnCurso(null);
    setResultado(r);
    setResultadoEl(false);
    setDesde(null);
    guardado.registrar('momento', { con: m.con.id, final, alcanzado: Math.round(alcanzado), ganado: r.ganado, lugar: s.lugar, segundos: Math.round(segundos), reaccion: reaccion ?? null });
    guardado.guardarYa(s);
  };

  const contestar = (id: string) => {
    const tipo = eRef.current.aviso?.tipo;
    hacer((s) => responder(s, id));
    if (tipo) guardado.registrar('aviso', { tipo, opcion: id });
  };

  const cicloNuevo = () => {
    if (!confirmarCiclo) {
      setConfirmarCiclo(true);
      return;
    }
    setConfirmarCiclo(false);
    setMenu(false);
    setEntrada('centro');
    setDesde(null);
    hacer(nuevoCiclo);
  };

  const empezarDeCero = () => {
    if (!window.confirm('¿Borrar la partida y empezar de cero?')) return;
    setMenu(false);
    setEntrada('centro');
    setDesde(null);
    setResultado(null);
    hacer(() => fresco());
  };

  /* ---------- botones de abajo ---------- */

  const acciones: Accion[] = [];
  // Cerca de algo del cuarto (alguien tirado, atado, una bolsa): `tipo:id`.
  const [tipoCerca, idCerca] = cerca && cerca.includes(':') ? (cerca.split(':') as [string, string]) : [null, ''];
  const accionesDeObjeto = (tipo: string, id: string) => {
    if (tipo === 'bulto') {
      acciones.push({ ...txt('sacarBolsa'), hacer: () => hacer(sacarBolsas), bolita: true });
      return;
    }
    if (tipo === 'preso') {
      const p = e.presos.find((x) => x.id === id);
      if (!p) return;
      const n = { nombre: p.nombre };
      acciones.push({ ...txt('darAgua', n), hacer: () => hacer((s) => darAPreso(s, id, 'agua')), bolita: true });
      acciones.push({ ...txt('darComida', n), hacer: () => hacer((s) => darAPreso(s, id, 'comida')), bolita: true });
      if (e.mochila.pastillas > 0) acciones.push({ ...txt('aguaPastillas', n), hacer: () => hacer((s) => darAPreso(s, id, 'pastillas')), bolita: true });
      if (e.mochila.pastillas > 1) acciones.push({ ...txt('todasPastillas', n), hacer: () => hacer((s) => darAPreso(s, id, 'todas')), bolita: true });
      acciones.push(p.cinta ? { ...txt('quitarCinta', n), hacer: () => hacer((s) => quitarCinta(s, id)), bolita: true } : { ...txt('taparBoca', n), hacer: () => hacer((s) => taparBoca(s, id)), bolita: true });
      acciones.push({ ...txt('soltarPreso', n), hacer: () => hacer((s) => pedirSoltar(s, id)), bolita: true });
      if (puedeDisparar(e)) acciones.push({ ...txt('disparar', n), hacer: () => hacer((s) => disparar(s, id)), bolita: true });
      return;
    }
    const c = e.caidos.find((x) => x.id === id);
    if (!c) return;
    const n = { nombre: c.nombre };
    const enCasaAqui = lugarAct.zona === 'casa';
    if (c.estado === 'herido') acciones.push({ ...txt('rematar', n), hacer: () => hacer((s) => rematar(s, id)), rosa: true, bolita: true, off: !e.mochila.arma || e.mochila.balas < 1 });
    if (c.estado === 'sedado') {
      if (e.lugar === 'casa-sotano') acciones.push({ ...txt('atar', n), hacer: () => hacer((s) => atar(s, id)), rosa: true, bolita: true });
      else if (enCasaAqui) acciones.push({ ...txt('arrastrar', n), hacer: () => hacer((s) => arrastrar(s, id)), rosa: true, bolita: true });
      if (puedeDisparar(e)) acciones.push({ ...txt('disparar', n), hacer: () => hacer((s) => disparar(s, id)), bolita: true });
    }
    if (c.estado === 'muerto') {
      if (c.bolsas < 2) acciones.push({ ...txt('embolsar', n), hacer: () => hacer((s) => embolsar(s, id)), rosa: true, bolita: true, off: e.mochila.bolsas < 1 });
      if (enCasaAqui && e.lugar !== 'casa-sotano') acciones.push({ ...txt('bajarCuerpo', n), hacer: () => hacer((s) => arrastrar(s, id)), bolita: true });
      if (c.bolsas >= 2) acciones.push({ ...txt('sacarCuerpo', n), hacer: () => hacer((s) => sacarCuerpo(s, id)), rosa: true, bolita: true });
    }
  };
  if (puedeCerrarAhora && sigue) {
    acciones.push({ ...txt('cerrar', { nombre: sigue.nombre }), hacer: cerrarPuerta, rosa: true, tour: 'cerrar' });
  }
  if (personaCerca) {
    const p = personaCerca.p;
    acciones.push({ ...txt('platicar'), hacer: () => hablar(p, 'conversar'), bolita: true });
    acciones.push({ ...txt('indirecta'), hacer: () => hablar(p, 'indirecta'), bolita: true });
    acciones.push({ ...txt('lucirte'), hacer: () => hablar(p, 'mostrarte'), bolita: true });
    if (sigue) acciones.push({ ...txt('ocupada', { nombre: sigue.nombre }), hacer: () => undefined, off: true, bolita: true });
    else acciones.push({ ...txt('invitar', { nombre: p.nombre }), hacer: () => invitarA(p), rosa: true, bolita: true });
    acciones.push({ ...txt('bajarle', { nombre: p.nombre }), hacer: () => hacerloAqui(p), rosa: true, bolita: true });
    if (puedeSedar(e) && !aquiEl) acciones.push({ ...txt('pastillas', { nombre: p.nombre }), hacer: () => (caeAqui(p.id), hacer((s) => sedar(s, p.id))), bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', { nombre: p.nombre }), hacer: () => (caeAqui(p.id), hacer((s) => disparar(s, p.id))), bolita: true });
  } else if (tipoCerca) {
    // Algo del cuarto: alguien tirado, atado o una bolsa. Solo lo que se le puede hacer a eso.
    accionesDeObjeto(tipoCerca, idCerca);
  } else if (juntoAEl && encerradoAqui) {
    // Encerrado no hay ternura ni nada más: solo la visita.
    acciones.push({ ...txt('visitarlo', { nombre: e.nombre }), hacer: () => hacer(abrirVisita), rosa: true, bolita: true });
  } else if (juntoAEl) {
    acciones.push({ ...txt('tierna'), hacer: serTierna, bolita: true });
    acciones.push({ ...txt('fria'), hacer: serFria, bolita: true });
    if (lugarAct.privado && !sigue && !e.final) acciones.push({ ...txt('conEl', { nombre: e.nombre }), hacer: conEl, rosa: true, bolita: true });
    if (puedeDisparar(e)) acciones.push({ ...txt('disparar', { nombre: e.nombre }), hacer: () => (caeAqui('el'), hacer((s) => disparar(s, 'el'))), bolita: true });
  } else {
    const r = e.rastros;
    if (lugarAct.id === 'casa-habitacion' && r.sabanas) acciones.push({ ...txt('sabanas'), hacer: () => limpiarYa('sabanas') });
    // En el baño, «Bañarte» abre el baño dibujado; en el vestidor, te bañas de una vez.
    const sucia = r.olor > 5 || e.cuerpo.manchas > 0 || e.cuerpo.cara || sinBano(e) || e.cuerpo.adentro > 0;
    if (lugarAct.escena === 'bano' && lugarAct.privado && sucia) acciones.push({ ...txt('banar'), hacer: () => setBanoAbierto(true), rosa: e.cuerpo.adentro > 0 });
    else if (lugarAct.escena === 'vestidor' && sucia) acciones.push({ ...txt('banar'), hacer: () => limpiarYa('banar') });
    if (r.despeinada && lugarAct.privado) acciones.push({ ...txt('peinar'), hacer: () => limpiarYa('peinar') });
    if (lugarAct.zona === 'casa' && r.ropa) acciones.push({ ...txt('ropa-tirada'), hacer: () => limpiarYa('ropa') });
    if (lugarAct.escena === 'sotano' && (r.sabanas || r.ropa)) acciones.push({ ...txt('caja'), hacer: () => limpiarYa('esconder') });
    // La lencería (en lugar del bikini): ponértela, quitártela, recoger lo tirado, lavar.
    const traes = puesta(e);
    if (lugarAct.privado && !sigue) {
      if (traes) acciones.push({ ...txt('quitarLenceria'), hacer: () => hacer(quitarLenceria) });
      else if ((lugarAct.zona === 'casa' && enArmario(e).length > 0) || tiradasAqui(e).length > 0) acciones.push({ ...txt('lenceria'), hacer: () => hacer(situacionLenceria) });
    }
    if (tiradasAqui(e).length > 0) acciones.push({ ...txt('recoger'), hacer: () => hacer(recogerTodo) });
    if (lugarAct.zona === 'casa' && lugarAct.escena === 'bano' && e.prendas.some((p) => p.mancha > 0 && p.sitio !== 'guardadaPorEl')) acciones.push({ ...txt('lavar'), hacer: () => hacer(lavar) });
    if (lugarAct.escena === 'bano' && lugarAct.privado && !sucia) acciones.push({ ...txt('menuBano'), hacer: () => setBanoAbierto(true) });
    if (e.cuerpo.desnuda) acciones.push({ ...txt('vestirse'), hacer: () => hacer((s) => situacionVestir(s, !!sigue)), rosa: true });
    if (tieneEspejo(e) && e.cuerpo.errores.some((x) => x !== 'ajena')) acciones.push({ ...txt('corregir'), hacer: () => hacer(corregir) });
  }
  // Las salidas: el gym como pretexto, su cartera en la mesa, el ascensor del hotel.
  if (!personaCerca && !e.situacion && !e.final) {
    if (puedeGym(e)) acciones.push({ ...txt('gym', { nombre: e.nombre }), hacer: () => hacer(pedirGym), rosa: true });
    if (puedeCartera(e)) acciones.push({ ...txt('cartera', { nombre: e.nombre }), hacer: () => hacer(abrirCartera) });
  }
  if (puedeAscensor(e) && sigue) acciones.push({ ...txt('ascensor', { nombre: sigue.nombre }), hacer: () => hacer(subirAscensor), rosa: true });
  // El seguro de la puerta (en cualquier lugar privado).
  const seguroAqui = e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;
  if (seguroAqui && !e.puerta.tocando) acciones.push({ ...txt('quitarSeguro'), hacer: () => hacer(quitarSeguro) });
  else if (!seguroAqui && puedeSeguro(e) && !personaCerca && !juntoAEl) acciones.push({ ...txt('seguro'), hacer: () => hacer(echarSeguro) });
  if (sigue && !personaCerca) acciones.push({ ...txt('soltar', { nombre: sigue.nombre }), hacer: despedir });
  // Al que te sigue: el vaso con pastillas en tu casa, o un tiro donde se puede.
  if (sigue && !personaCerca && !tipoCerca) {
    const id = sigue.id;
    if (puedeSedar(e) && !aquiEl) acciones.push({ ...txt('pastillasSigue', { nombre: sigue.nombre }), hacer: () => (caeAqui(id), hacer((s) => sedar(s, id))) });
    if (puedeDisparar(e)) acciones.push({ ...txt('dispararSigue', { nombre: sigue.nombre }), hacer: () => (caeAqui(id), hacer((s) => disparar(s, id))) });
  }
  if (!personaCerca && !juntoAEl) {
    if (sangreAqui(e)) acciones.push({ ...txt('limpiarSangre'), hacer: () => hacer(limpiarSangre) });
    if (casquilloAqui(e)) acciones.push({ ...txt('recogerCasquillo'), hacer: () => hacer(recogerCasquillo) });
    acciones.push({ ...txt('mochila'), hacer: () => abrirTel('mochila') });
  }
  if (!personaCerca && !juntoAEl) {
    acciones.push({ ...txt('mapa'), hacer: () => setMapa(true) });
    acciones.push({ ...txt('esperar'), hacer: () => hacer((s) => avanzar(s, AJUSTES.acciones.esperar?.minutos ?? 15)) });
  }

  // Las que apagaste en /editor (activa: false) no salen.
  const visibles = acciones.filter((a) => AJUSTES.acciones[a.id]?.activa !== false);
  const enBolita = visibles.filter((a) => a.bolita);
  const enDock = visibles.filter((a) => !a.bolita);
  // Durante el acto siguen las mismas opciones (menos irte a otro lado), arriba del panel del momento.
  const dockVisible = enCurso ? enDock.filter((a) => !['mapa', 'soltar', 'cerrar', 'conEl', 'mochila', 'dispararSigue', 'pastillasSigue'].includes(a.id)) : enDock;
  const botonesDock = dockVisible.map((a) => (
    <button
      key={a.id}
      type="button"
      className={cn(styles.dockBtn, a.rosa && styles.dockRosa)}
      onClick={a.hacer}
      disabled={a.off || dockApagado}
      aria-label={a.texto}
      data-tour={a.tour}
    >
      <span className={styles.dockIco} aria-hidden>
        {a.ico}
      </span>
      {a.corto}
    </button>
  ));
  const bolita: BolitaDatos | null =
    enBolita.length > 0 && cerca
      ? { id: cerca, ico: juntoAEl ? '🤍' : tipoCerca ? '⚠️' : '💗', titulo: juntoAEl ? e.nombre : tipoCerca ? (gente.find((g) => g.id === cerca)?.nombre ?? '') : (personaCerca?.p.nombre ?? ''), acciones: enBolita }
      : null;

  // La primera vez que sale una bolita, se explica cómo usarla.
  const bolitaId = bolita?.id ?? null;
  useEffect(() => {
    if (!listo || !bolitaId || bloqueado || yaVista('paseo-bolita')) return;
    const id = window.setTimeout(
      () =>
        mostrarGuia(
          [
            {
              el: '[data-tour="bolita"]',
              titulo: 'La bolita de acciones',
              texto: 'Mantén apretada la bolita y se abren más. Sin soltar, arrastra hasta la que quieras y suéltala ahí para hacerla. También puedes tocarla una vez y luego tocar la opción.',
              lado: 'bottom',
            },
          ],
          { id: 'paseo-bolita' },
        ),
      600,
    );
    return () => window.clearTimeout(id);
  }, [listo, bolitaId, bloqueado]);

  /* ---------- quién está cerca ---------- */

  let quien: ReactNode;
  if (personaCerca) {
    quien = (
      <>
        <b>{personaCerca.p.nombre}</b>
        <span>
          {personaCerca.p.pista} · {personaCerca.hace}
        </span>
      </>
    );
  } else if (juntoAEl) {
    quien = (
      <>
        <b>♥ {e.nombre}</b>
        <span>«{piensa}»</span>
      </>
    );
  } else if (sigue) {
    const pista = puedeCerrarAhora ? 'aquí pueden quedarse a solas' : aquiEl ? `${e.nombre} está aquí` : !lugarAct.privado ? 'busca un lugar con 🔒' : 'aquí él podría verlos';
    quien = (
      <>
        <b>♥ {sigue.nombre} te sigue</b>
        <span>{pista}</span>
      </>
    );
  } else if (aquiEl) {
    quien = (
      <span>
        {e.nombre} está aquí: {el.hace}.
      </span>
    );
  } else {
    quien = (
      <span>
        Él está en {lugarEl.nombre.toLowerCase()}: {el.hace}.{elCerca(e) ? ' Muy cerca de ti.' : ''}
      </span>
    );
  }

  const rastros: string[] = [];
  if (e.rastros.sabanas) rastros.push('Las sábanas huelen a otro: cámbialas en tu habitación.');
  if (e.rastros.ropa) rastros.push('Quedó ropa tirada: escóndela en tu casa.');
  if (e.rastros.despeinada) rastros.push('Traes el pelo revuelto: si pasas junto a alguien lo va a notar. Arréglatelo en un lugar privado o báñate.');
  if (e.rastros.olor > 5) rastros.push(`Hueles a otro perfume (${Math.round(e.rastros.olor)}%): báñate.`);
  if (e.rastros.escondido) rastros.push('Hay una caja escondida en el sótano. Si él baja, puede encontrarla.');
  rastros.push(...rastrosArma(e));
  rastros.push(...rastrosEncuentro(e));
  const enMochila = resumenMochila(e);
  if (enMochila && (e.mochila.arma || e.mochila.pastillas)) rastros.push(`🎒 ${enMochila}`);

  return (
    <div className={styles.root}>
      <header className={styles.top}>
        <span className={styles.topLugar}>
          {lugarAct.nombre}
          {lugarAct.privado ? ' 🔒' : ''}
        </span>
        <span className={styles.topChip} data-tour="reloj">
          {pausa ? '❚❚ ' : '🕐 '}
          <b>{hora(e.reloj)}</b>
        </span>
        <span className={styles.topChip} aria-label="Tu satisfacción">
          💗 <b>{Math.round(e.sat)}</b>
        </span>
        <BotonTelefono e={e} onAbrir={() => abrirTel()} />
        {puedeFs && (
          <button type="button" className={styles.menuBtn} onClick={pantallaCompleta} aria-label={fs ? 'Salir de pantalla completa' : 'Pantalla completa'}>
            {fs ? '🡼' : '⛶'}
          </button>
        )}
        <button type="button" className={styles.menuBtn} onClick={() => setProbador(true)} aria-label="Probar gestos y acciones de ella" title="Probar gestos y acciones de ella">
          🧪
        </button>
        <button type="button" className={styles.menuBtn} onClick={() => setMenu(true)} aria-label="Menú" data-tour="menu">
          ☰
        </button>
      </header>

      <Escenario
        clave={e.lugar}
        lenta={temblando(e)}
        escena={lugarAct.escena}
        ancho={ancho}
        luz={luz}
        puertas={puertas}
        gente={gente}
        ropa={ropaVista}
        ropaN={ropaN}
        lenceria={lenceriaVista}
        tiradas={tiradasVista}
        despeinada={!!e.rastros.despeinada}
        gestoElla={gesto(caraElla)}
        seguidor={sigue ? { look: sigue.look, g: gesto('embobado'), nombre: sigue.nombre } : null}
        seguidorDesde={desde}
        entrada={entrada}
        bloqueado={bloqueado}
        acto={enCurso ? { ocultar: enCurso.con ? ['sigue', enCurso.con.id, 'el'] : ['el'] } : null}
        xElla={xElla}
        onCapa={setCapaActo}
        tapaDesde={enCurso ? tapaActo : null}
        camara={camaraActo}
        foco={focoActo}
        burbuja={burbuja}
        bolita={bolita}
        efecto={efecto}
        onEfectoFin={() => setAbrazando(false)}
        onCerca={setCerca}
        onPuerta={alPuerta}
      />

      {/* Dónde está él (el medallón) */}
      <Medallon e={e} hacer={hacer} />
      {/* Su burbuja de chat: su cara del color de su ánimo; tocarla abre su chat (también durante el acto) */}
      {!tel && <BurbujaEl e={e} onAbrir={() => abrirTel('mensajes', 'el')} />}

      {/* Mientras alguien habla, este texto se esconde: el globo es lo que importa. */}
      {!burbuja && (
        <div className={styles.info}>
          {notaViva && (
            <p key={e.ultima} className={styles.nota}>
              {e.ultima}
            </p>
          )}
          <div className={styles.quien} data-tour="quien">
            {quien}
            <button type="button" className={styles.ayuda} onClick={verGuia} aria-label="Cómo se juega">
              ?
            </button>
          </div>
        </div>
      )}

      {dockVisible.length > 0 && !enCurso && <div className={styles.dock} data-tour="acciones">{botonesDock}</div>}

      {/* Mapa: a dónde vas al salir a la calle */}
      {mapa && (
        <MapaDeLaCiudad
          zonas={zonas.map(
            (z): ZonaEnMapa => ({
              id: z,
              tipo: z.startsWith('casa-') ? 'casa-otro' : z,
              nombre: zonaNombre(z, e.ciclo),
              lugares: todos
                .filter((l) => l.zona === z)
                .map((l) => ({
                  id: l.id,
                  nombre: l.nombre,
                  privado: l.privado,
                  escena: l.escena,
                  aqui: l.id === e.lugar,
                  el: el.lugar === l.id,
                  gente: presentes(e, l.id).map(({ p }) => ({ id: p.id, nombre: p.nombre, color: p.look.ropa })),
                })),
            }),
          )}
          nombreEl={e.nombre}
          zonaActual={lugarAct.zona}
          onIr={irA}
          onCerrar={() => setMapa(false)}
        />
      )}

      {/* Probador: ver a ella con cualquier gesto, pose, ropa o acción */}
      {probador && <ProbadorDeLaChica onCerrar={() => setProbador(false)} />}

      {/* Avisos de él: mensajes, sorpresas, que te busca */}
      {e.aviso && !enCurso && !resultado && (
        <div className={styles.veloAbajo}>
          <div className={styles.hoja} role="dialog" aria-label="Aviso">
            <p className={styles.zonaH}>{TITULO_AVISO[e.aviso.tipo]}</p>
            <p className={styles.avisoTexto}>{e.aviso.texto}</p>
            <div className={styles.avisoOpciones}>
              {e.aviso.opciones.map((o) => (
                <button key={o.id} type="button" className={styles.accion} onClick={() => contestar(o.id)}>
                  {o.texto}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Las situaciones del mundo: pagar, cobros, el cruce, vestirte, la lencería… En el momento solo las urgentes. */}
      {e.situacion && !resultado && !e.aviso && (!enCurso || e.situacion.urgente) && (
        <PanelSituacion e={e} alto={!!enCurso} encima={tel} onElegir={(id) => hacer((s) => elegirOpcion(s, id))} />
      )}

      {/* La puerta: él toca y tú decides (también encima del momento) */}
      {banoAbierto && <EscenaBano e={e} hacer={hacer} onCerrar={() => setBanoAbierto(false)} />}
      <PanelPuerta e={e} hacer={hacer} enActo={!!enCurso} />

      {/* ¡Ya viene!: él camina hacia tu cuarto y tienes unos segundos */}
      <PanelYaViene e={e} hacer={hacer} alSeguir={seguirAunqueVenga} />

      {/* El teléfono (la barra de arriba sigue a la vista durante el acto) */}
      {/* Cuando él ya no está bien: el botón rojo para llamar, siempre a la vista */}
      {!tel && <BotonLlamarYa e={e} onAbrir={() => abrirTel('llamar')} />}
      {tel && <Telefono e={e} hacer={hacer} onCerrar={() => setTel(false)} alto={!!enCurso} appInicial={telApp} subInicial={telSub} onViajar={!enCurso && !personaCerca && !juntoAEl && !e.escena ? viajar : undefined} />}

      {/* Menú */}
      {menu && (
        <div className={styles.velo} onClick={() => setMenu(false)}>
          <nav className={styles.menu} aria-label="Menú" onClick={(ev) => ev.stopPropagation()}>
            <h2 className={styles.menuH}>El paseo</h2>
            <p className={styles.menuSub}>
              Ciclo {e.ciclo + 1} · Día {e.dia} · {hora(e.reloj)}
            </p>
            <div className={styles.menuEl}>
              <p>
                <b>♥ {e.nombre}</b> · {ETAPAS[et]}
              </p>
              <p>
                Está en {lugarEl.nombre.toLowerCase()}: {el.hace}.
              </p>
              <p>
                Sospecha {Math.round(e.sospecha)}% · Quiebre {Math.round(e.quiebre)}%
              </p>
            </div>
            {rastros.length > 0 && (
              <div className={styles.menuEl}>
                <p>
                  <b>Rastros</b>
                </p>
                {rastros.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            )}
            <button
              type="button"
              className={styles.menuBtn2}
              onClick={() => {
                setMenu(false);
                setMapa(true);
              }}
            >
              🗺 Ir a otro lugar
            </button>
            <button
              type="button"
              className={styles.menuBtn2}
              onClick={() => {
                setMenu(false);
                setProbador(true);
              }}
            >
              🧪 Probar gestos y acciones de ella
            </button>
            <a className={styles.menuBtn2} href="/editor">
              🛠 Editor de monos y acciones
            </a>
            <button type="button" className={styles.menuBtn2} onClick={verGuia}>
              ❓ Cómo se juega
            </button>
            <button type="button" className={styles.menuBtn2} onClick={() => setPausa((x) => !x)}>
              {pausa ? '▶ Seguir el tiempo' : '❚❚ Pausar el tiempo'}
            </button>
            <button
              type="button"
              className={styles.menuBtn2}
              onClick={() => {
                hacer(dejarPista);
                setMenu(false);
              }}
            >
              🔎 Dejar una pista a la vista
            </button>
            {puedeCambiar(e) && (
              <button type="button" className={styles.menuBtn2} onClick={cicloNuevo}>
                {confirmarCiclo ? 'Toca otra vez para confirmar' : '💔 Ciclo nuevo: enamorar a otro'}
              </button>
            )}

            {guardado.estado !== 'apagada' && (
              <div className={styles.nubeEstado}>
                {guardado.estado === 'lista' ? (
                  <p>
                    ☁️ Tu partida se guarda sola{guardado.email ? ` (${guardado.email})` : ''}.{' '}
                    <button type="button" className={styles.linkBtn} onClick={guardado.salir}>
                      Salir
                    </button>
                  </p>
                ) : guardado.estado === 'enviado' ? (
                  <p>Te llegó un enlace a {guardado.email}. Ábrelo en este mismo teléfono.</p>
                ) : guardado.estado === 'enviando' || guardado.estado === 'cargando' ? (
                  <p>{guardado.estado === 'enviando' ? 'Enviando…' : 'Buscando tu partida…'}</p>
                ) : (
                  <form
                    className={styles.nubeForm}
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      guardado.enviar(correo);
                    }}
                  >
                    <p>Para no perder tu partida, escribe tu correo y te llega un enlace para entrar.</p>
                    <input
                      className={styles.nubeIn}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="tu@correo.com"
                      value={correo}
                      onChange={(ev) => setCorreo(ev.target.value)}
                    />
                    <button type="submit" className={styles.menuBtn2}>
                      Mandar enlace
                    </button>
                  </form>
                )}
                {guardado.mensaje && <p>{guardado.mensaje}</p>}
              </div>
            )}

            <Link href="/palabras" className={styles.menuBtn2}>
              Tus palabras
            </Link>
            <button type="button" className={styles.menuBtn2} onClick={empezarDeCero}>
              Empezar de cero
            </button>
            <p className={styles.menuSub}>Juego de ficción. Todos los personajes son adultos e inventados.</p>
          </nav>
        </div>
      )}

      {/* El momento a solas */}
      {enCurso && (
        <Momento
          escena={lugarAct.escena}
          ancho={ancho}
          capa={capaActo}
          x={xElla.current}
          lugar={lugarAct.nombre}
          otro={enCurso.con ? { nombre: enCurso.con.nombre, look: enCurso.con.look } : { nombre: e.nombre, look: LOOK_EL }}
          nombreEl={e.nombre}
          etapa={enCurso.etapa}
          sospecha={enCurso.sospecha}
          plan={enCurso.plan}
          conEl={!enCurso.con}
          residuo={enCurso.residuo ?? null}
          lenceria={lenceriaVista}
          entra={e.senal.entra + llegaEl}
          puertaEl={puertaDeEl}
          llamaEl={enCurso.con ? probLlamada(e) : 0}
          extra={dockVisible.length > 0 ? <div className={styles.dockActo}>{botonesDock}</div> : null}
          onTapa={setTapaActo}
          camara={camaraActo}
          foco={focoActo}
          onFin={alTerminar}
        />
      )}

      {/* Cómo terminó */}
      {resultado && (
        <button type="button" className={styles.toastFin} onClick={() => setResultado(null)} aria-label={FIN_TOAST.cerrar}>
          <b>{resultadoEl ? CON_EL.titulo[resultado.final].replaceAll('{n}', e.nombre) : (tituloFin ?? TITULO_FINAL[resultado.final])}</b> · +{resultado.ganado} 💗
          <p>{resultado.frase}</p>
        </button>
      )}
    </div>
  );
}
