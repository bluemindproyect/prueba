'use client';

import { useEffect, useState } from 'react';
import { DISTRACCIONES, NOMBRE_ACTIVIDAD } from '../../datos/textos-rutina-puerta-cuerpo';
import { COLOR_ANIMO, NOMBRE_ANIMO } from '../../datos/textos-telefono-contactos-caso';
import { HUD } from '../../datos/textos-pantalla-sistemas';
import { GANAR_TIEMPO, MADRE } from '../../datos/textos-encierro-locura-y-luto';
import { APPS_TEL, DOCK, INICIO, LLAMAR_UI, TEL, WIDGET } from '../../datos/textos-telefono-iphone';
import type { AppId } from '../../datos/textos-telefono-iphone';
import { elFuera, hora, tramoActual } from '../../reacciones/reacciones-del-mundo';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { TipoDistraccion } from '../../reacciones/sistemas-estado';
import { animoDe, conTelefono, margenEl } from '../../reacciones/telefono';
import { sinLeerContactos } from '../../reacciones/chats';
import { distraer, porQueNo } from '../../reacciones/distracciones';
import { fijosArriba, puedeAcusar } from '../../reacciones/encierro';
import { mandarConMadre, puedeConMadre } from '../../reacciones/finales';
import { deudasAbiertas } from '../../reacciones/deudas';
import { cn } from '@/lib/cn';
import { CaraEl, colorQueda, con } from './comun';
import type { Hacer, PropsApp } from './comun';
import { Glifo, IconoApp } from './iconos';
import type { Glifo as TipoGlifo } from './iconos';
import { AppMensajes } from './app-mensajes';
import { AppLlamar } from './app-llamar';
import { AppContactos } from './app-contactos';
import { AppCalendario } from './app-calendario';
import { AppMochila } from './app-mochila';
import { AppTienda } from './app-tienda';
import { AppTaxi } from './app-taxi';
import { AppAjustes, AppCamara, AppCaso, AppFotos } from './apps-sueltas';
import { AppCartera } from './app-cartera';
import styles from './telefono.module.css';

/* ---------- lo que se cuenta en los globitos rojos ---------- */

export const sinLeerEl = (e: Estado): number => e.chat.filter((m) => m.de === 'el' && !m.leido).length;
export const sinLeerTodo = (e: Estado): number => sinLeerEl(e) + sinLeerContactos(e);

function globitos(e: Estado): Partial<Record<AppId, number>> {
  return {
    mensajes: sinLeerTodo(e),
    contactos: e.contactos.filter((c) => c.demanda && !c.candado && !c.muerto && !c.archivado && c.vence !== null).length,
    calendario: e.planes.filter((p) => p.estado === 'abierto').length,
    cartera: deudasAbiertas(e).length,
    llamar: fijosArriba(e) && puedeAcusar(e) ? 1 : 0,
  };
}

/* ---------- el botón para sacarlo ---------- */

export function BotonTelefono({ e, onAbrir, flotante }: { e: Estado; onAbrir: () => void; flotante?: boolean }) {
  const n = sinLeerTodo(e);
  const aqui = conTelefono(e);
  return (
    <button type="button" className={cn(styles.telBtn, flotante && styles.telFlotante)} onClick={onAbrir} aria-label={HUD.telefono}>
      <Glifo id="telefono" size={24} />
      {(!aqui || e.bateria <= 20) && <span className={styles.telBat}>{aqui ? `${Math.round(e.bateria)}%` : '—'}</span>}
      {n > 0 && <span className={styles.globito}>{n}</span>}
    </button>
  );
}

/** Cuando él ya no está bien: un botón rojo, siempre a la vista, que abre la llamada. */
export function BotonLlamarYa({ e, onAbrir }: { e: Estado; onAbrir: () => void }) {
  if (!fijosArriba(e) || !puedeAcusar(e)) return null;
  return (
    <button type="button" className={styles.llamarYa} onClick={onAbrir}>
      <Glifo id="auricular" size={18} />
      {LLAMAR_UI.urgente}
    </button>
  );
}

/* ---------- la barra de estado ---------- */

function BarraEstado({ e }: { e: Estado }) {
  const b = Math.max(0, Math.min(100, e.bateria));
  const color = e.cargandoEn === e.lugar ? '#34c759' : b <= 20 ? '#ff3b30' : 'currentColor';
  return (
    <div className={styles.estado}>
      <span>{hora(e.reloj)}</span>
      <span className={styles.estadoDer}>
        <span className={styles.senal} aria-hidden>
          {[4, 6, 8, 11].map((h) => (
            <i key={h} style={{ height: h }} />
          ))}
        </span>
        {Math.round(b)}%
        <span className={styles.pila} aria-label={HUD.bateria}>
          <i style={{ width: `${b}%`, background: color }} />
        </span>
        {e.cargandoEn === e.lugar && <Glifo id="rayo" size={12} color="#34c759" />}
      </span>
    </div>
  );
}

/* ---------- el recuadro de él en la pantalla de inicio ---------- */

const GLIFO_DISTRACCION: Record<TipoDistraccion, TipoGlifo> = { comprar: 'bolsa', favor: 'llave', llamar: 'auricular', escribir: 'burbuja', tarde: 'reloj' };

function WidgetEl({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const [abierto, setAbierto] = useState(false);
  if (elFuera(e)) {
    return (
      <div className={styles.widget}>
        <div className={styles.widgetArriba}>
          <CaraEl animo="gris" size={50} gris />
          <div className={styles.widgetTexto}>
            <b>{con(WIDGET.fuera, e)}</b>
          </div>
        </div>
      </div>
    );
  }
  if (e.encierro?.dentro) {
    return (
      <div className={styles.widget}>
        <div className={styles.widgetArriba}>
          <CaraEl animo="gris" size={50} />
          <div className={styles.widgetTexto}>
            <b>{con(WIDGET.encerrado, e)}</b>
          </div>
        </div>
      </div>
    );
  }
  const tr = tramoActual(e);
  const fijo = e.final === 'coma' || e.final === 'depresion';
  const animo = fijo ? 'gris' : animoDe(e);
  const m = margenEl(e);
  const k = fijo ? 1 : Math.max(0, Math.min(1, m.min / Math.max(1, m.total)));
  const tipos = Object.keys(DISTRACCIONES) as TipoDistraccion[];
  const conMama = e.contactos.some((c) => c.id === MADRE.id);
  return (
    <div className={styles.widget}>
      <div className={styles.widgetArriba}>
        <CaraEl animo={animo} size={50} aro={COLOR_ANIMO[animo]} />
        <div className={styles.widgetTexto}>
          <b>{con(WIDGET.titulo, e)}</b>
          <span>
            {tr ? NOMBRE_ACTIVIDAD[tr.act] : ''} · {NOMBRE_ANIMO[animo]}
          </span>
        </div>
        <div className={styles.widgetMin}>
          {fijo ? '—' : m.min}
          <small>{fijo ? WIDGET.fijo : WIDGET.minutos}</small>
        </div>
      </div>
      <div className={styles.barrita}>
        <i style={{ width: `${k * 100}%`, background: colorQueda(k) }} />
      </div>
      {!fijo && (
        <button type="button" className={styles.ganar} onClick={() => setAbierto((x) => !x)}>
          {WIDGET.ganar}
        </button>
      )}
      {abierto && !fijo && (
        <div className={styles.distracciones}>
          {tipos.map((t) => {
            const d = DISTRACCIONES[t];
            const no = porQueNo(e, t);
            const usos = e.distracciones[t];
            return (
              <button key={t} type="button" className={styles.distraccion} disabled={!!no} onClick={() => hacer((s) => distraer(s, t))}>
                <Glifo id={GLIFO_DISTRACCION[t]} size={22} color="#5b3d8a" />
                <span>
                  <b>{d.texto}</b>
                  <small>
                    {no === 'bateria' ? GANAR_TIEMPO.sinBateria : no ? GANAR_TIEMPO.noSePuede : d.detalle}
                    {usos > 0 ? ` · ${WIDGET.usado.replace('{k}', String(usos)).replace('{v}', usos === 1 ? WIDGET.vez : WIDGET.veces)}` : ''}
                  </small>
                </span>
              </button>
            );
          })}
          {conMama && (
            <button type="button" className={styles.distraccion} disabled={!puedeConMadre(e)} onClick={() => hacer(mandarConMadre)}>
              <Glifo id="corazon" size={22} color="#c2306a" />
              <span>
                <b>{con(MADRE.boton, e)}</b>
                <small>{MADRE.detalle}</small>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- el aparato ---------- */

export function Telefono({ e, hacer, onCerrar, alto, appInicial, subInicial, onViajar, onInvitar, onRegistrar, onGuardarYa }: { e: Estado; hacer: Hacer; onCerrar: () => void; alto?: boolean; appInicial?: AppId; subInicial?: string; onViajar?: PropsApp['viajar']; onInvitar?: PropsApp['invitar']; onRegistrar?: PropsApp['registrar']; onGuardarYa?: PropsApp['guardarYa'] }) {
  const [app, setApp] = useState<AppId | null>(appInicial ?? null);
  const [sub, setSub] = useState<string | null>(subInicial ?? null);
  // Mientras está abierto gasta más batería.
  useEffect(() => {
    hacer((s) => (s.telefonoAbierto ? s : { ...s, telefonoAbierto: true }));
    return () => hacer((s) => (s.telefonoAbierto ? { ...s, telefonoAbierto: false } : s));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const abrir = (a: AppId, s?: string) => {
    setApp(a);
    setSub(s ?? null);
  };
  const inicio = () => {
    setApp(null);
    setSub(null);
  };
  const aqui = conTelefono(e);
  const prendido = aqui && e.bateria > 0;
  const nums = globitos(e);
  const props: PropsApp = { e, hacer, abrir, sub, setSub, viajar: onViajar, invitar: onInvitar, registrar: onRegistrar, guardarYa: onGuardarYa };
  const oscura = app === 'camara' || (app === 'llamar' && !!sub);
  const fondo = !app && prendido;

  return (
    <div className={cn(styles.velo, alto && styles.veloAlto)} onClick={onCerrar}>
      <div className={styles.aparato} role="dialog" aria-label={HUD.telefono} onClick={(ev) => ev.stopPropagation()}>
        <div className={cn(styles.pantalla, fondo && (e.fondo ? styles.fondoFoto : styles.fondoInicio), oscura && styles.appOscura)} style={!prendido ? { background: '#000', color: '#fff' } : undefined}>
          <span className={styles.isla} />
          <BarraEstado e={e} />
          {!prendido ? (
            <div className={styles.inicio} style={{ justifyContent: 'center', textAlign: 'center' }}>
              <b style={{ fontSize: '1.2rem' }}>{aqui ? TEL.apagado : TEL.lejos}</b>
              <p style={{ opacity: 0.7, fontSize: '0.85rem' }}>{aqui ? TEL.apagadoTexto : TEL.lejosTexto}</p>
            </div>
          ) : !app ? (
            <div className={styles.inicio}>
              {e.fondo && (
                <span className={styles.marcaFoto}>
                  <Glifo id="pareja" size={110} />
                </span>
              )}
              <WidgetEl e={e} hacer={hacer} />
              <div className={styles.rejilla}>
                {INICIO.map((a) => (
                  <BotonApp key={a} app={a} n={nums[a] ?? 0} dia={e.dia} onAbrir={() => abrir(a)} />
                ))}
              </div>
              <div className={styles.dock}>
                {DOCK.map((a) => (
                  <BotonApp key={a} app={a} n={nums[a] ?? 0} dia={e.dia} onAbrir={() => abrir(a)} />
                ))}
              </div>
            </div>
          ) : (
            <div className={cn(styles.app, oscura && styles.appOscura)} key={app}>
              {app === 'mensajes' && <AppMensajes {...props} />}
              {app === 'llamar' && <AppLlamar {...props} />}
              {app === 'contactos' && <AppContactos {...props} />}
              {app === 'fotos' && <AppFotos {...props} />}
              {app === 'camara' && <AppCamara {...props} />}
              {app === 'cartera' && <AppCartera {...props} />}
              {app === 'calendario' && <AppCalendario {...props} />}
              {app === 'caso' && <AppCaso {...props} />}
              {app === 'mochila' && <AppMochila {...props} />}
              {app === 'tienda' && <AppTienda {...props} />}
              {app === 'taxi' && <AppTaxi {...props} />}
              {app === 'ajustes' && <AppAjustes {...props} />}
            </div>
          )}
          <button type="button" className={styles.barraInicio} onClick={app ? inicio : onCerrar} aria-label={app ? TEL.barra : TEL.cerrar} style={{ color: fondo || oscura || !prendido ? '#fff' : '#111' }}>
            <i />
          </button>
        </div>
      </div>
    </div>
  );
}

function BotonApp({ app, n, dia, onAbrir }: { app: AppId; n: number; dia: number; onAbrir: () => void }) {
  return (
    <button type="button" className={styles.icono} onClick={onAbrir} aria-label={APPS_TEL[app].nombre}>
      <span className={styles.cuadro} style={{ background: 'none', boxShadow: 'none' }}>
        <IconoApp app={app} dia={dia} />
      </span>
      <span className={styles.nombreApp}>{APPS_TEL[app].nombre}</span>
      {n > 0 && <span className={styles.globito}>{n}</span>}
    </button>
  );
}
