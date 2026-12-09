'use client';

import { useEffect, useState } from 'react';
import { YA_VIENE } from '../datos/textos-te-cacha';
import type { AccionYaViene } from '../datos/textos-te-cacha';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { lugarPorId, personas } from '../reacciones/reacciones-del-mundo';
import { accionesYaViene, conSeguro, entraEl, hacerYaViene, puedeSeguirCon } from '../reacciones/te-cacha';
import { animoDe } from '../reacciones/telefono';
import { cn } from '@/lib/cn';
import { CaraEl } from './telefono/comun';
import { IconoYaViene, PuertaConPasos } from './dibujos-ya-viene';
import styles from './panel-ya-viene.module.css';

type Hacer = (f: (s: Estado) => Estado) => void;

/**
 * ¡Ya viene!: él camina hacia tu cuarto. El reloj del juego espera y aquí corren segundos de
 * verdad. Cada tarjeta es algo que alcanzas a hacer (con su dibujo y lo que tarda); solo puedes
 * hacer una a la vez. Al acabarse el tiempo, entra y ves lo que vio.
 */
export function PanelYaViene({ e, hacer, alSeguir }: { e: Estado; hacer: Hacer; alSeguir: () => void }) {
  const a = e.alerta;
  const [fin, setFin] = useState(0);
  const [ya, setYa] = useState(0);
  const [haciendo, setHaciendo] = useState<{ id: AccionYaViene; hasta: number; seg: number } | null>(null);
  const [visto, setVisto] = useState<string | null>(null);

  // Empieza la cuenta.
  useEffect(() => {
    if (!a) return;
    setFin(Date.now() + a.segundos * 1000);
    setYa(Date.now());
    setHaciendo(null);
    const id = window.setInterval(() => setYa(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [a?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Termina lo que estabas haciendo.
  useEffect(() => {
    if (!haciendo || ya < haciendo.hasta) return;
    const k = haciendo.id;
    setHaciendo(null);
    hacer((s) => hacerYaViene(s, k));
  }, [ya, haciendo, hacer]);

  // Se acabó el tiempo: entra.
  const entrar = () => {
    setHaciendo(null);
    setVisto(entraEl(e).ultima);
    hacer((s) => entraEl(s));
  };
  useEffect(() => {
    if (a && fin && ya >= fin) entrar();
  }, [ya, fin]); // eslint-disable-line react-hooks/exhaustive-deps

  if (visto && !a) {
    return (
      <div className={styles.fondo} role="dialog" aria-label={YA_VIENE.quePasa}>
        <div className={styles.tarjeta}>
          <div className={styles.resultado}>
            <CaraEl animo={animoDe(e)} size={88} />
            <div className={styles.voz}>{visto}</div>
            <button type="button" className={styles.boton} onClick={() => setVisto(null)}>
              {YA_VIENE.seguir}
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (!a) return null;

  const total = a.segundos * 1000;
  const queda = Math.max(0, fin - ya);
  const parte = fin ? queda / total : 1;
  const acciones = accionesYaViene(e);
  const n = e.nombre;
  const r = 36;
  const vuelta = 2 * Math.PI * r;

  return (
    <div className={styles.fondo} role="dialog" aria-label={YA_VIENE.titulo.replace('{n}', n)}>
      <div className={styles.tarjeta}>
        <h3 className={styles.titulo}>{YA_VIENE.titulo.replace('{n}', n)}</h3>
        <p className={styles.sub}>{YA_VIENE.sub.replace('{l}', lugarPorId(e.ciclo, a.lugar).nombre.toLowerCase())}</p>
        <div className={styles.arriba}>
          <PuertaConPasos size={92} cerca={1 - parte} />
          <div className={cn(styles.reloj, styles.late)}>
            <svg viewBox="0 0 84 84" width={84} height={84} aria-hidden>
              <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
              <circle cx="42" cy="42" r={r} fill="none" stroke={parte > 0.4 ? '#ffd60a' : '#ff3b30'} strokeWidth="7" strokeLinecap="round" strokeDasharray={vuelta} strokeDashoffset={vuelta * (1 - parte)} />
            </svg>
            <b>
              {Math.ceil(queda / 1000)}
              <small>{YA_VIENE.segundos}</small>
            </b>
          </div>
        </div>
        <div className={styles.acciones}>
          {acciones.map((x) => {
            const esta = haciendo?.id === x.id;
            const otra = !!haciendo && !esta;
            return (
              <button key={x.id} type="button" className={cn(styles.accion, otra && styles.accionOff)} disabled={!!haciendo} onClick={() => setHaciendo({ id: x.id, hasta: Date.now() + x.seg * 1000, seg: x.seg })}>
                {esta && <span className={styles.llenando} style={{ animationDuration: `${x.seg}s` }} />}
                <span className={styles.seg}>
                  {x.seg}
                  {YA_VIENE.segundos}
                </span>
                <IconoYaViene que={x.id} size={52} />
                <b>{x.corto}</b>
                <small>{x.detalle}</small>
              </button>
            );
          })}
        </div>
        {puedeSeguirCon(e) && (
          <button type="button" className={cn(styles.accion, styles.accionSeguir, !!haciendo && styles.accionOff)} disabled={!!haciendo} onClick={alSeguir}>
            <IconoYaViene que="seguir" size={58} />
            <span className={styles.seguirTexto}>
              <b>{YA_VIENE.seguirCon.corto.replace('{p}', personas(e.ciclo).find((p) => p.id === e.pendiente)?.nombre ?? '')}</b>
              <small>{conSeguro(e) ? YA_VIENE.seguirCon.cerrado : YA_VIENE.seguirCon.abierto}</small>
            </span>
          </button>
        )}
        <div className={styles.abajo}>
          <button type="button" className={cn(styles.boton, styles.botonRojo)} onClick={entrar}>
            {YA_VIENE.listo}
          </button>
        </div>
      </div>
    </div>
  );
}
