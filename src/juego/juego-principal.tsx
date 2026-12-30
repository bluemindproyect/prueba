'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Escenario } from './escenario/escenario-caminar';
import type { Camara, Foco } from './escenario/escenario-caminar';
import type { Burbuja } from './escenario/escenario-caminar';
import { Momento } from './escenas/escena-momento-intimo';
import type { ResiduoFin } from './escenas/escena-momento-intimo';
import { MapaDeLaCiudad } from './escenario/mapa-de-la-ciudad';
import type { ZonaEnMapa } from './escenario/mapa-de-la-ciudad';
import { ProbadorDeLaChica } from './chica/probador-de-la-chica';
import type { BolitaDatos } from './escenario/bolita-menu-acciones';
import type { Efecto } from './animaciones/animacion-abrazo';
import { LOOK_EL, T } from './datos/datos-lugares-personas-y-tiempos';
import type { Persona } from './datos/datos-lugares-personas-y-tiempos';
import { gestoDeEl } from './caras/caras-lista-de-gestos';
import {
  cercaniaVista,
  distante,
  elAqui,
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
  responder,
  revivir,
  seducir,
  siguientePaso,
  ternura,
  tramoEl,
} from './reacciones/reacciones-del-mundo';
import type { Estado, Limpieza } from './reacciones/reacciones-del-mundo';
import { lugaresDelMapa } from './reacciones/encierro';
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
import { manchasVisibles, marcarEncuentro, situacionVestir } from './reacciones/cuerpo';
import { conjuntoDe, marcarResiduo, puesta, sinBano, tiradasAqui } from './reacciones/lenceria';
import { metaDelMomento } from './reacciones/coartadas';
import { verActo } from './reacciones/contactos';
import { elTirado } from './reacciones/arma-y-sotano';
import { irEnTaxi } from './reacciones/taxi';
import type { Fuente } from './reacciones/sistemas-estado';
import { despuesDelMomento, probLlamada, temblando } from './reacciones/encuentro-extra';
import { LLAMADA_ACTO } from './datos/textos-encuentro';
import type { ExtraMomento } from './reacciones/encuentro-extra';
import { CON_EL, FIN_TOAST } from './datos/textos-pantalla-sistemas';
import { usePersistentState } from '@/lib/use-persistent-state';
import { cn } from '@/lib/cn';
import { CLAVE, FRASES_BULTO, TITULO_AVISO, TITULO_FINAL, conVeces, gesto, listaDeRastros, paraGlobo, zonaNombre } from './pantalla-principal/ayudas';
import { EscenaAuto } from './escenas/escena-auto';
import type { Acc, EnCurso } from './pantalla-principal/ayudas';
import { armarGente } from './pantalla-principal/armar-gente';
import { lookGastado } from './chico/desgaste-de-el';
import { FUERA_DEL_ACTO, armarAcciones } from './pantalla-principal/armar-acciones';
import { MenuDelPaseo } from './pantalla-principal/menu-del-paseo';
import { QuienEstaCerca } from './pantalla-principal/quien-esta-cerca';
import { useGuiasDelPaseo, verGuiaOtraVez } from './pantalla-principal/usar-guias-del-paseo';
import { usePantallaCompleta, useQuitarDespues, useReloj, useVisibleUnRato } from './pantalla-principal/usar-reloj-y-pantalla';
import { CALLE, salidaDe } from './exterior/calle-reglas';
import type { LugarFueraId } from './exterior/contrato';
import { CALLE_UI } from './datos/exterior/textos-calle';
import styles from './juego-principal.module.css';

// La calle en 3D solo se baja cuando sales; en el servidor no hay dónde pintarla.
const CalleDesdeArriba = dynamic(() => import('./exterior/calle-desde-arriba'), { ssr: false });

/**
 * El paseo: la pantalla principal. Ella camina con el dedo por los cuartos vistos de lado y
 * abajo dice quién está cerca y qué puedes hacer. Une el escenario, la invitación, el momento
 * a solas, el resultado, el mapa, los avisos de él, el menú, la guía y el guardado en la nube.
 * Usa la misma partida que «El mundo»: se sigue donde te quedaste.
 *
 * Las piezas grandes viven en `pantalla-principal/`:
 *   ayudas.ts              tipos, tablas y funciones chicas
 *   armar-gente.ts         quién se dibuja en el cuarto
 *   armar-acciones.ts      qué botones salen (bolita y abajo)
 *   menu-del-paseo.tsx     el menú ☰
 *   quien-esta-cerca.tsx   la línea de abajo
 *   usar-guias-del-paseo   cuándo sale cada parte del tutorial
 *   usar-reloj-y-pantalla  el reloj del juego, pantalla completa y lo que se va solo
 */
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
  /** la calle vista desde arriba: por dónde saliste, si pasa algo y en qué lugar vas */
  const [salida, setSalida] = useState<LugarFueraId>('casa');
  const [escenaCalle, setEscenaCalle] = useState(false);
  const [nombreCalle, setNombreCalle] = useState<string>(CALLE_UI.calle);
  const [enCurso, setEnCurso] = useState<EnCurso | null>(null);
  const [peleaCon, setPeleaCon] = useState<Persona | null>(null);
  const [escenaAuto, setEscenaAuto] = useState<{ persona: Persona; fase: 'trayecto' | 'detenida' | 'acercamiento' } | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  /** el resultado es del acto con él */
  const [resultadoEl, setResultadoEl] = useState(false);
  const [confirmarCiclo, setConfirmarCiclo] = useState(false);
  const [efecto, setEfecto] = useState<Efecto | null>(null);
  const efectoN = useRef(0);
  /** mientras dura el abrazo no se puede hacer otra cosa */
  const [abrazando, setAbrazando] = useState(false);
  /** el teléfono abierto (y con qué app, si se abre directo en una) */
  const [tel, setTel] = useState(false);
  const [telApp, setTelApp] = useState<AppId | undefined>(undefined);
  const [telSub, setTelSub] = useState<string | undefined>(undefined);
  const abrirTel = (app?: AppId, sub?: string) => {
    setTelApp(app);
    setTelSub(sub);
    setTel(true);
  };
  const pantalla = usePantallaCompleta();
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

  useReloj(listo, pausa || probador || escenaCalle, MIN_POR_SEG, setE);

  // La nota de abajo se muestra unos segundos y luego se va sola, para no tapar nada.
  const notaViva = useVisibleUnRato(e.ultima, 6000);
  // Los globos se van solos.
  const quitarBurbuja = useCallback((v: null) => setBurbuja(v), []);
  useQuitarDespues(burbuja, quitarBurbuja, 4800);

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
  const enCalle = e.lugar === CALLE;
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
    const iA = zona.findIndex((l) => l.id === antes),
      iY = zona.findIndex((l) => l.id === lugarAct.id);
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
  useQuitarDespues(resultado, setResultado, 6500);

  // Encerrado: en la cárcel agarrado a las rejas; en el psiquiátrico con la camisa de fuerza.
  const encerradoAqui = aquiEl && !!e.encierro?.dentro && e.lugar === e.encierro.tipo;
  const gente = armarGente({ e, aqui, xs, ancho, aquiEl, encerradoAqui, conQuienEstuvo, elCeloso, gestoEl, tramo20, xTirado: xTirado.current });

  // Encerrado, se queja en voz alta: globo encima de él cada vez que suelta una.
  const quejas = e.senal.queja;
  useEffect(() => {
    if (encerradoAqui && e.quejaTexto) decir('el', e.quejaTexto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quejas]);

  const caraElla = juntoAEl ? 'dulce' : personaCerca ? (corazones(e, personaCerca.p) >= 3 ? 'seduccion' : 'calculadora') : sigue ? 'burla' : 'neutra';

  const verGuia = () => {
    setMenu(false);
    verGuiaOtraVez();
  };

  /* ---------- jugadas ---------- */

  const hablar = (p: Persona, acc: Acc) => {
    const s = hacer((x) => seducir(x, p, acc));
    decir(p.id, s.ultima);
  };

  const invitarA = (p: Persona) => {
    // Si Daniel está presente, primero se ofrece provocar una discusión para crear la oportunidad.
    if (elAqui(eRef.current)) {
      setPeleaCon(p);
      return;
    }
    const x0 = xs[p.id] ?? null;
    const s = hacer((x) => invitar(x, p));
    const si = s.pendiente === p.id;
    if (si) setDesde(x0);
    decir(si ? 'sigue' : p.id, s.ultima);
    guardado.registrar('invitar', { con: p.id, si, lugar: s.lugar });
  };

  const provocarPelea = () => {
    const p = peleaCon;
    if (!p) return;
    const s = hacer((x) => {
      const texto = `${x.nombre} discute con ${p.nombre}. Ella se ofrece a llevarlo a casa para que puedan hablar con calma.`;
      return { ...x, sospecha: Math.min(100, x.sospecha + 5), ultima: texto, log: [texto, ...x.log].slice(0, 40) };
    });
    void s;
    setPeleaCon(null);
    setEscenaAuto({ persona: p, fase: 'trayecto' });
    setCerca(null);
    guardado.registrar('pelea-y-traslado', { con: p.id, lugar: eRef.current.lugar });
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

  /** Ella llegó a una orilla: pasa al cuarto de al lado o sale a la calle, vista desde arriba. */
  const alPuerta = (lado: 'izq' | 'der') => {
    const s = eRef.current;
    const pu = puertasDe(lugares(s.ciclo), lugarPorId(s.ciclo, s.lugar));
    const d = lado === 'izq' ? pu.izq : pu.der;
    setBurbuja(null);
    if (d.tipo === 'salida') {
      setSalida(salidaDe(s, s.lugar));
      setCerca(null);
      setDesde(null);
      hacer((x) => ir(x, CALLE, 1));
      return;
    }
    setEntrada(lado === 'izq' ? 'der' : 'izq');
    setDesde(null);
    hacer((x) => ir(x, d.id));
  };

  /** Ir a un lugar desde el mapa, o por la puerta si ya estás enfrente (tarda menos). */
  const irA = (id: string, minutos?: number) => {
    const s = eRef.current;
    if (id === CALLE) setSalida(salidaDe(s, s.lugar));
    setCerca(null);
    const pu = puertasDe(lugares(s.ciclo), lugarPorId(s.ciclo, id));
    setEntrada(pu.izq.tipo === 'salida' ? 'izq' : 'centro');
    setDesde(null);
    setBurbuja(null);
    setMapa(false);
    hacer((x) => ir(x, id, minutos));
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

  /* ---------- botones: la bolita y los de abajo ---------- */

  // Cerca de algo del cuarto (alguien tirado, atado, una bolsa): `tipo:id`.
  const [tipoCerca, idCerca] = cerca && cerca.includes(':') ? (cerca.split(':') as [string, string]) : [null, ''];
  const visibles = armarAcciones(
    { e, lugarAct, personaCerca, sigue, juntoAEl, aquiEl, encerradoAqui, puedeCerrarAhora, tipoCerca, idCerca },
    {
      hacer,
      hablar,
      invitarA,
      hacerloAqui,
      cerrarPuerta,
      serTierna,
      serFria,
      conEl,
      despedir,
      limpiarYa,
      abrirBano: () => setBanoAbierto(true),
      abrirMapa: () => setMapa(true),
      abrirTel,
      caeAqui,
    },
  );
  const enBolita = visibles.filter((a) => a.bolita);
  const enDock = visibles.filter((a) => !a.bolita);
  const dockVisible = enCurso ? enDock.filter((a) => !FUERA_DEL_ACTO.includes(a.id)) : enDock;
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

  useGuiasDelPaseo({ listo, sinGuias: !!enCurso || !!e.alerta || enCalle, sigue, puedeCerrarAhora, enCurso: !!enCurso, bolitaId: bolita?.id ?? null, bloqueado });

  return (
    <div className={styles.root}>
      <header className={styles.top}>
        <span className={styles.topLugar}>
          {enCalle ? nombreCalle : lugarAct.nombre}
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
        {pantalla.puede && (
          <button type="button" className={styles.menuBtn} onClick={pantalla.alternar} aria-label={pantalla.activa ? 'Salir de pantalla completa' : 'Pantalla completa'}>
            {pantalla.activa ? '🡼' : '⛶'}
          </button>
        )}
        <button type="button" className={styles.menuBtn} onClick={() => setProbador(true)} aria-label="Probar gestos y acciones de ella" title="Probar gestos y acciones de ella">
          🧪
        </button>
        <button type="button" className={styles.menuBtn} onClick={() => setMenu(true)} aria-label="Menú" data-tour="menu">
          ☰
        </button>
      </header>

      {enCalle ? (
        <CalleDesdeArriba
          e={e}
          hacer={hacer}
          desde={salida}
          quieto={bloqueado || pausa}
          acompanante={sigue}
          onEntrar={(id) => irA(id, 2)}
          onMapa={() => setMapa(true)}
          onEscena={setEscenaCalle}
          onLugar={setNombreCalle}
          registrar={guardado.registrar}
        />
      ) : (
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
          manchasElla={manchasVisibles(e)}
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
      )}

      {/* Dónde está él (el medallón) */}
      <Medallon e={e} hacer={hacer} />
      {/* Su burbuja de chat: su cara del color de su ánimo; tocarla abre su chat (también durante el acto) */}
      {!tel && <BurbujaEl e={e} onAbrir={() => abrirTel('mensajes', 'el')} />}

      {/* Mientras alguien habla, este texto se esconde: el globo es lo que importa. */}
      {!burbuja && !escenaCalle && (
        <div className={styles.info}>
          {notaViva && (
            <p key={e.ultima} className={styles.nota}>
              {e.ultima}
            </p>
          )}
          {!enCalle && (
            <div className={styles.quien} data-tour="quien">
              <QuienEstaCerca
                e={e}
                personaCerca={personaCerca}
                juntoAEl={juntoAEl}
                piensa={piensa}
                sigue={sigue}
                puedeCerrarAhora={puedeCerrarAhora}
                aquiEl={aquiEl}
                lugarPrivado={lugarAct.privado}
                lugarEl={lugarEl.nombre}
                haceEl={el.hace}
              />
              <button type="button" className={styles.ayuda} onClick={verGuia} aria-label="Cómo se juega">
                ?
              </button>
            </div>
          )}
        </div>
      )}

      {dockVisible.length > 0 && !enCurso && !enCalle && (
        <div className={styles.dock} data-tour="acciones">
          {botonesDock}
        </div>
      )}

      {/* Mapa: a dónde vas al salir a la calle */}
      {mapa && (
        <MapaDeLaCiudad
          onPasear={enCalle ? undefined : () => irA(CALLE, 1)}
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

      {peleaCon && (
        <div className={styles.veloAbajo}>
          <div className={styles.hoja} role="dialog" aria-modal="true" aria-label="Provocar una discusión">
            <p className={styles.zonaH}>Una oportunidad</p>
            <p className={styles.avisoTexto}>Daniel está aquí. Puedes provocar una discusión entre él y {peleaCon.nombre} y después ofrecerte a llevarlo a casa.</p>
            <div className={styles.avisoOpciones}>
              <button type="button" className={styles.accion} onClick={provocarPelea}>Generar pelea</button>
              <button type="button" className={styles.accion} onClick={() => setPeleaCon(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {escenaAuto && (
        <EscenaAuto
          nombre={escenaAuto.persona.nombre}
          fase={escenaAuto.fase}
          onDetener={() => setEscenaAuto((x) => x ? { ...x, fase: 'detenida' } : x)}
          onAcercarte={() => setEscenaAuto((x) => x ? { ...x, fase: 'acercamiento' } : x)}
          onContinuar={() => setEscenaAuto(null)}
        />
      )}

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
        <MenuDelPaseo
          e={e}
          etapa={et}
          lugarEl={lugarEl.nombre}
          haceEl={el.hace}
          rastros={listaDeRastros(e)}
          pausa={pausa}
          onPausa={() => setPausa((x) => !x)}
          confirmarCiclo={confirmarCiclo}
          onCicloNuevo={cicloNuevo}
          guardado={guardado}
          hacer={hacer}
          onCerrar={() => setMenu(false)}
          onMapa={() => setMapa(true)}
          onProbador={() => setProbador(true)}
          onGuia={verGuia}
          onEmpezarDeCero={empezarDeCero}
        />
      )}

      {/* El momento a solas */}
      {enCurso && (
        <Momento
          escena={lugarAct.escena}
          ancho={ancho}
          capa={capaActo}
          x={xElla.current}
          lugar={lugarAct.nombre}
          otro={enCurso.con ? { nombre: enCurso.con.nombre, look: enCurso.con.look } : { nombre: e.nombre, look: lookGastado(Math.round(e.quiebre / 5) * 5) }}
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
