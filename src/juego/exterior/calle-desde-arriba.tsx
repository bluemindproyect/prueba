'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { AccionFuera, LugarFueraId, OpcionFuera, P2, Papel, Paso, Reaccion, SituacionFuera } from './contrato';
import type { Lienzo } from './calle-lienzo';
import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { presentes } from '../reacciones/reacciones-del-mundo';
import { soltar } from '../reacciones/reacciones-momento-a-solas';
import { CALLE_UI, NOMBRE_LUGAR } from '../datos/exterior/textos-calle';
import { repartoFuera } from '../datos/exterior/reparto-fuera';
import { montarLienzo } from './calle-lienzo';
import { accionesAqui, aplicarReaccion, cambiosDe, chanceDeEl, conocidoEnLaCalle, elEnLaCalle, elegirSituacion, llenar, marcarAfuera, momentoEn, papelDe, personaDe, vecinosDeAhora } from './calle-reglas';
import { elegirReaccion, seCumple } from './condiciones';
import styles from './calle-desde-arriba.module.css';

/**
 * La calle vista desde arriba: caminas con el dedo, te topas con gente y decides qué haces.
 * Lo que provocas cambia los mismos números que usa el resto del juego.
 */
interface Props {
  e: Estado;
  hacer: (f: (s: Estado) => Estado) => Estado;
  /** a qué parte de la calle saliste */
  desde: LugarFueraId;
  /** hay algo encima (mapa, teléfono, un aviso) */
  quieto: boolean;
  /** quien va contigo */
  acompanante: Persona | null;
  onEntrar: (lugarId: string) => void;
  onMapa: () => void;
  /** hay una escena en curso: el reloj del juego se detiene */
  onEscena: (activa: boolean) => void;
  onLugar: (nombre: string) => void;
  registrar: (tipo: string, datos: Record<string, unknown>) => void;
}

type Tarjeta =
  | { tipo: 'cuenta'; texto: string }
  | { tipo: 'opciones'; texto: string; opciones: { id: string; texto: string; elegir: () => void }[] }
  | { tipo: 'fin'; texto: string; cambios: string[] }
  | { tipo: 'lista'; grupos: { titulo: string; filas: { id: string; texto: string; hacer: () => void }[] }[] };
interface Aqui { lugar: LugarFueraId | null; entra: string | null; parada: boolean }

/** segundos caminando antes de que pase algo */
const PRIMERA = 8;
const ENTRE = [26, 48] as const;
/** a cuántos metros de la banqueta de un lugar puede pasar algo */
const CERCA_LUGAR = 16;
const lejos = (a: P2, b: P2): number => Math.hypot(a.x - b.x, a.z - b.z);

export default function CalleDesdeArriba(props: Props) {
  const p = useRef(props);
  p.current = props;
  const caja = useRef<HTMLDivElement>(null);
  const abajo = useRef<HTMLDivElement>(null);
  const obra = useRef<Obra | null>(null);
  const [listo, setListo] = useState<'cargando' | 'si' | 'no'>('cargando');
  const [tarjeta, setTarjeta] = useState<Tarjeta | null>(null);
  const [aqui, setAqui] = useState<Aqui>({ lugar: null, entra: null, parada: false });
  const [camino, setCamino] = useState(false);

  useEffect(() => {
    let o: Obra | null = null;
    // Un respiro para que se alcance a pintar el aviso de que estás saliendo.
    const id = window.setTimeout(() => {
      if (!caja.current) return;
      o = armarObra({ caja: caja.current, props: p, tapado: () => abajo.current?.offsetHeight ?? 0, setTarjeta, setAqui, alCaminar: () => setCamino(true), alPerderse: () => setListo('no') });
      obra.current = o;
      setListo(o ? 'si' : 'no');
    }, 40);
    return () => {
      window.clearTimeout(id);
      o?.soltar();
      obra.current = null;
      p.current.onEscena(false);
    };
  }, []);

  useEffect(() => obra.current?.quieto(props.quieto), [props.quieto, listo]);
  useEffect(() => obra.current?.hora(props.e.reloj), [props.e.reloj, listo]);
  const nombre = aqui.lugar ? NOMBRE_LUGAR[aqui.lugar] : CALLE_UI.calle;
  useEffect(() => p.current.onLugar(nombre), [nombre]);

  const con = props.acompanante;
  return (
    <div className={styles.calle}>
      <div ref={caja} className={styles.caja} />
      {listo === 'cargando' && <p className={styles.carga}>{CALLE_UI.cargando}</p>}
      {listo === 'no' && (
        <div className={styles.carga}>
          <p>{CALLE_UI.sin3d}</p>
          <button type="button" className={styles.fuerte} onClick={props.onMapa}>
            {CALLE_UI.mapa}
          </button>
          <button type="button" className={styles.boton} onClick={() => props.onEntrar('casa-habitacion')}>
            {CALLE_UI.volver}
          </button>
        </div>
      )}

      {listo === 'si' && (
        <div ref={abajo} className={styles.abajo}>
          {tarjeta ? (
            <div className={styles.tarjeta} role="dialog" aria-label={CALLE_UI.canvas}>
              {tarjeta.tipo !== 'lista' && (
                <p className={styles.texto} aria-live="polite">
                  {tarjeta.texto}
                </p>
              )}
              {tarjeta.tipo === 'opciones' &&
                tarjeta.opciones.map((o) => (
                  <button key={o.id} type="button" className={styles.fila} onClick={o.elegir}>
                    {o.texto}
                  </button>
                ))}
              {tarjeta.tipo === 'fin' && (
                <>
                  {tarjeta.cambios.length > 0 && <p className={styles.cambios}>{tarjeta.cambios.join(' · ')}</p>}
                  <button type="button" className={styles.fuerte} onClick={() => obra.current?.seguir()}>
                    {CALLE_UI.seguir}
                  </button>
                </>
              )}
              {tarjeta.tipo === 'lista' && (
                <>
                  <div className={styles.lista}>
                    {tarjeta.grupos.map((g) => (
                      <section key={g.titulo}>
                        <h2>{g.titulo}</h2>
                        {g.filas.map((f) => (
                          <button key={f.id} type="button" className={styles.fila} onClick={f.hacer}>
                            {f.texto}
                          </button>
                        ))}
                      </section>
                    ))}
                  </div>
                  <button type="button" className={styles.liga} onClick={() => obra.current?.cerrarLista()}>
                    {CALLE_UI.nada}
                  </button>
                </>
              )}
            </div>
          ) : (
            <>
              {!camino && <p className={styles.pista}>{CALLE_UI.comoCaminar}</p>}
              <div className={styles.barra}>
                {aqui.entra && (
                  <button type="button" className={cn(styles.boton, styles.entrar)} onClick={() => aqui.entra && props.onEntrar(aqui.entra)}>
                    {CALLE_UI.entrar}
                  </button>
                )}
                <button type="button" className={styles.boton} onClick={() => obra.current?.abrirLista(con)}>
                  {CALLE_UI.hacerAlgo}
                </button>
                <button type="button" className={styles.boton} onClick={props.onMapa}>
                  {aqui.parada ? CALLE_UI.lejos : CALLE_UI.mapa}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- lo que pasa en la calle ---------- */

interface Obra {
  quieto(si: boolean): void;
  hora(minutos: number): void;
  abrirLista(con: Persona | null): void;
  cerrarLista(): void;
  seguir(): void;
  soltar(): void;
}
interface Partes {
  caja: HTMLElement;
  props: { current: Props };
  tapado: () => number;
  setTarjeta: (t: Tarjeta | null) => void;
  setAqui: (a: Aqui) => void;
  alCaminar: () => void;
  alPerderse: () => void;
}

function armarObra({ caja, props, tapado, setTarjeta, setAqui, alCaminar, alPerderse }: Partes): Obra | null {
  const e = (): Estado => props.current.e;
  const conmigo = (): Persona | null => props.current.acompanante;
  /** quien hace el papel de `otro`: con quien vas, o el conocido que anda por ahí */
  const conocidoDeHoy = (): Persona | null => presentes(e()).find(({ p }) => p.id !== e().pendiente)?.p ?? conocidoEnLaCalle(e());
  let otro: Persona | null = conmigo() ?? conocidoDeHoy(), reparto = repartoFuera(e().ciclo, otro ?? undefined);
  let libre = true, espera = PRIMERA, caminado = 0, cuadros = 0, clave = '', vivo = true;

  const lienzo: Lienzo | null = montarLienzo({
    caja, reparto, etiqueta: CALLE_UI.canvas, tapado, alPerderse,
    clases: { canvas: styles.canvas, globo: styles.globo, palanca: styles.palanca },
    nombre: (papel) => (papel === 'el' ? e().nombre : reparto[papel].nombre),
    cadaCuadro,
  });
  if (!lienzo) return null;
  const { escena } = lienzo, { director, mundo } = escena;
  const ella = () => director.actores.get('ella') ?? director.poner('ella', 'casa.banqueta');
  const esta = (papel: Papel): boolean => { const a = director.actores.get(papel); return !!a?.presente && !a.coche; };
  const aMetros = (papel: Papel): number => { const a = director.actores.get(papel); return a?.presente ? lejos(a, ella()) : Infinity; };

  /* ---------- la gente de la calle ---------- */
  const cambiarOtro = (q: Persona | null): void => { otro = q; reparto = repartoFuera(e().ciclo, q ?? undefined); escena.cambiar('otro', reparto.otro); };
  /** Pone a quien anda afuera a esta hora, siempre lejos de tu vista para que nadie salga de la nada. */
  const poblar = (alSalir: boolean): void => {
    const s = e(), cabe = (en: P2): boolean => alSalir || lejos(en, ella()) > 17, c = conmigo();
    if (c) {
      if (otro?.id !== c.id) { cambiarOtro(c); director.limpiar(['vecina', 'vecino', 'tendero', 'el']); }
      if (!esta('otro')) { const a = ella(), l = mundo.chocar(a, { x: a.x + 0.95, z: a.z }, 0.28); director.poner('otro', { ...l, rumbo: a.rumbo }); }
    } else if (!esta('otro') || aMetros('otro') > 24) {
      const q = conocidoDeHoy(), papel = q && papelDe(s, q.id), sitio = papel === 'amigo' ? 'gym.banqueta' : papel === 'companero' ? 'parada.banqueta' : 'parque.banca';
      if (q && (q.id !== otro?.id || !esta('otro')) && cabe(director.punto(sitio))) { if (q.id !== otro?.id) cambiarOtro(q); director.poner('otro', sitio, sitio === 'parque.banca' ? 'sentarse' : 'ver-telefono'); }
    }
    for (const v of vecinosDeAhora(s)) if (!director.actores.get(v.papel)?.presente && cabe(director.punto(v.en))) director.poner(v.papel, v.en, v.mov);
    const suyo = elEnLaCalle(s);
    if (suyo && !director.actores.get('el')?.presente && cabe(director.punto(suyo))) director.poner('el', suyo, 'esperar');
  };
  /** Los que se quedan en la calle cuando termina una escena. */
  const seQuedan = (): Papel[] => [...(otro && esta('otro') ? (['otro'] as const) : []), ...vecinosDeAhora(e()).map((v) => v.papel), ...(elEnLaCalle(e()) ? (['el'] as const) : [])];

  /* ---------- caminar ---------- */
  function cadaCuadro(dt: number, camina: boolean): void {
    if (!vivo || !lienzo) return;
    if (libre && conmigo()) director.acompanar('otro', dt);
    if (camina) { caminado += dt; if (caminado > 0.8 && caminado - dt <= 0.8) alCaminar(); }
    if (cuadros++ % 12 === 0) mirarAlrededor();
    if (!libre) return;
    if (cuadros % 90 === 0) poblar(false);
    if (camina) espera -= dt;
    if (espera <= 0) {
      const l = lugarCerca(CERCA_LUGAR), s = l && elegirSituacion(e(), l, otro, !!conmigo());
      if (l && s) actuar(s, l); else espera = 5;
    }
  }
  const lugarCerca = (tope: number): LugarFueraId | null => {
    const a = ella(); let mejor: LugarFueraId | null = null, d = tope;
    for (const l of Object.values(mundo.lugares)) { const x = lejos(l.sitios.banqueta ?? l.centro, a); if (x < d) { d = x; mejor = l.id; } }
    return mejor;
  };
  const mirarAlrededor = (): void => {
    const a = ella(), l = lugarCerca(13);
    const puerta = Object.values(mundo.lugares).find((x) => x.entraA && x.sitios.puerta && lejos(x.sitios.puerta, a) < 2.6);
    const n: Aqui = { lugar: l, entra: puerta?.entraA ?? null, parada: l === 'parada' }, k = `${n.lugar}|${n.entra}`;
    if (k !== clave) { clave = k; setAqui(n); }
  };

  /* ---------- escenas ---------- */
  const parar = (): void => { libre = false; lienzo.libre(false); props.current.onEscena(true); };
  const nombreDe = (papel: Papel): string => personaDe(e(), papel, otro)?.nombre ?? reparto[papel].nombre;
  const decir = (t: string, papel: Papel): string => llenar(t, e(), null, nombreDe(papel));
  const listos = (pasos: readonly Paso[], papel: Papel): Paso[] => pasos.map((x) => (x.dice ? { ...x, dice: decir(x.dice, papel) } : x));
  /** corre los pasos; si ya te fuiste de la calle, no sigue */
  const correr = (pasos: readonly Paso[], papel: Papel, luego: () => void): void => director.hacer(listos(pasos, papel), () => { if (vivo) luego(); });
  const elTeVe = (): boolean => aMetros('el') < 24 && mundo.seVen(ella(), director.actores.get('el') ?? ella());

  /** Suma lo que pasó a tu partida y enseña cómo quedó. */
  const cerrar = (rs: { r: Reaccion; quien: Papel }[], papel: Papel, ids: readonly string[], texto: string): void => {
    const persona = personaDe(e(), papel, otro), seFue = !!conmigo() && !esta('otro'), antes = e();
    props.current.hacer((x) => {
      let s = seFue ? soltar(x) : x;
      for (const { r, quien } of rs) s = aplicarReaccion(s, r, { texto: decir(r.texto, papel), persona, testigo: quien === 'el' || quien === 'otro' ? null : personaDe(s, quien, otro) });
      return marcarAfuera(s, ids);
    });
    setTarjeta({ tipo: 'fin', texto, cambios: cambiosDe(rs.map((x) => x.r), antes, persona) });
  };

  function actuar(s: SituacionFuera, lugar: LugarFueraId): void {
    const papel: Papel = s.reparto.includes('otro') ? 'otro' : (s.reparto.find((q) => q !== 'el') ?? 'otro');
    parar();
    // Se queda quien ya está cerca; los que participan y están lejos llegan como dice la escena.
    director.limpiar([...director.actores.keys()].filter((q) => (q === 'otro' && conmigo()) || (s.reparto.includes(q) ? aMetros(q) < 12 : q !== 'el' && aMetros(q) < 40)));
    escena.mirarA(conmigo() ? ['otro', ...s.reparto] : s.reparto);
    const texto = decir(s.texto, papel);
    setTarjeta({ tipo: 'cuenta', texto });
    props.current.registrar('calle-situacion', { id: s.id, lugar });
    correr(s.arranque, papel, () => {
      const m = momentoEn(e(), conmigo() ? 'otro' : null, personaDe(e(), papel, otro), { teVe: s.reparto.includes('el') || elTeVe() });
      const elegir = (o: OpcionFuera): void => {
        const r = elegirReaccion(o.reacciones, m), cuenta = decir(r.texto, papel);
        // Mientras pasa, se lee lo que elegiste y no salen los botones de pasear.
        setTarjeta({ tipo: 'cuenta', texto: decir(o.texto, papel) });
        correr(o.pasos, papel, () => {
          setTarjeta({ tipo: 'cuenta', texto: cuenta });
          correr(r.pasos, papel, () => cerrar([{ r, quien: s.reparto.find((q) => q !== 'el' && q !== 'otro') ?? 'vecina' }], papel, [s.id, o.id], cuenta));
        });
        props.current.registrar('calle-opcion', { id: s.id, opcion: o.id, reaccion: r.id });
      };
      setTarjeta({ tipo: 'opciones', texto, opciones: s.opciones.filter((o) => seCumple(o.si, m)).map((o) => ({ id: o.id, texto: decir(o.texto, papel), elegir: () => elegir(o) })) });
    });
  }

  /** Él justo va pasando: un lugar a unos metros desde donde te ve. */
  const elPasa = (): boolean => {
    const a = ella();
    for (let i = 0; i < 12; i++) {
      const g = (i * 5 * Math.PI) / 6, q = { x: a.x + Math.sin(g) * 6.5, z: a.z + Math.cos(g) * 6.5 };
      if (lejos(mundo.chocar(q, q, 0.4), q) < 0.05 && mundo.seVen(q, a)) { director.poner('el', { ...q, rumbo: g + Math.PI }); return true; }
    }
    return false;
  };
  const hacerAccion = (a: AccionFuera, con: Papel | null, lugar: LugarFueraId): void => {
    const papel: Papel = con ?? 'otro';
    parar(); setTarjeta({ tipo: 'cuenta', texto: decir(a.nombre, papel) });
    escena.mirarA(con ? [con] : []);
    correr(a.pasos, papel, () => {
      const ven = a.reacciones.filter(({ quien }) => {
        if (quien === con) return true;
        if (quien === 'el') return elTeVe() || (!esta('el') && Math.random() < chanceDeEl(e(), lugar) && elPasa());
        const x = director.actores.get(quien);
        return !!x?.presente && aMetros(quien) < 20 && mundo.seVen(ella(), x);
      });
      escena.mirarA([...(con ? [con] : []), ...ven.map((v) => v.quien)]);
      const m = momentoEn(e(), con, con ? personaDe(e(), con, otro) : null, { teVe: ven.some((v) => v.quien === 'el'), cercania: a.si?.cercania ?? 'platicando' });
      const cola = ven.map(({ quien, casos }) => ({ quien, r: elegirReaccion(casos, m) })), hechas = [...cola];
      let texto: string = CALLE_UI.nadieVio;
      const sigue = (): void => {
        const x = cola.shift();
        if (!x) { cerrar(hechas, papel, [a.id], texto); return; }
        texto = decir(x.r.texto, papel);
        setTarjeta({ tipo: 'cuenta', texto });
        correr(x.r.pasos, papel, sigue);
      };
      sigue();
      props.current.registrar('calle-accion', { id: a.id, lugar, vieron: ven.length });
    });
  };

  const volverAPasear = (): void => {
    setTarjeta(null); libre = true; lienzo.libre(true); escena.mirarA([]);
    props.current.onEscena(false);
  };

  /* ---------- empieza ---------- */
  director.poner('ella', `${props.current.desde}.banqueta`);
  poblar(true);
  escena.hora(e().reloj, true);

  return {
    quieto: lienzo.quieto,
    hora: (m) => escena.hora(m),
    abrirLista(c) {
      const l = lugarCerca(40) ?? 'parque', cerca = [...director.actores.keys()].filter((q) => q !== 'ella' && esta(q) && aMetros(q) < 6);
      const todas = accionesAqui(e(), l, otro, !!c, cerca), grupos: Extract<Tarjeta, { tipo: 'lista' }>['grupos'] = [];
      for (const papel of new Set(todas.map((t) => t.con))) {
        const filas = todas.filter((t) => t.con === papel).map(({ accion }) => ({ id: accion.id, texto: decir(accion.nombre, papel ?? 'otro'), hacer: () => hacerAccion(accion, papel, l) }));
        if (papel === 'otro' && c) filas.push({ id: 'despedirte', texto: decir(CALLE_UI.despedirte, 'otro'), hacer: () => { props.current.hacer(soltar); director.despedir(seQuedan().filter((q) => q !== 'otro')); volverAPasear(); } });
        grupos.push({ titulo: papel ? decir(CALLE_UI.con, papel) : CALLE_UI.sola, filas });
      }
      parar();
      setTarjeta({ tipo: 'lista', grupos });
    },
    cerrarLista: volverAPasear,
    seguir() {
      director.despedir(seQuedan());
      espera = ENTRE[0] + Math.random() * (ENTRE[1] - ENTRE[0]);
      volverAPasear();
    },
    soltar() { vivo = false; lienzo.soltar(); },
  };
}
