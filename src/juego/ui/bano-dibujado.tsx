'use client';

import { useState } from 'react';
import { Cuerpo, POSES, ROPA_DESNUDA } from '../chica/chica-cuerpo-ropa-y-poses';
import { gestoPorId, GESTOS } from '../caras/caras-lista-de-gestos';
import { BANO_DIBUJO } from '../datos/textos-puerta-armario-bano';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import { elCerca, limpiar } from '../reacciones/reacciones-del-mundo';
import { accionBano, lavarseAdentro, tapaRuido } from '../reacciones/cuerpo';
import type { AccionBano } from '../reacciones/cuerpo';
import { nombreDelOtro, sinBano } from '../reacciones/lenceria';
import { GlifoCasa } from './iconos-casa';
import type { Glifo } from './iconos-casa';
import { LavadoIntimo } from './lavado-intimo';
import { cn } from '@/lib/cn';
import styles from './casa.module.css';

/**
 * EL BAÑO DIBUJADO
 * Tú en la regadera, la puerta con su pestillo, el espejo que se empaña y el vapor. Todo se toca.
 * Si traes lo del otro adentro, un punto rosa late entre tus piernas: tócalo y pasas al primer
 * plano para lavarte ahí abajo.
 */

type Hacer = (f: (s: Estado) => Estado) => void;
const gesto = (id: string) => gestoPorId(id) ?? GESTOS[0];

/** Dónde se ven las manchas en tu cuerpo (en el viewBox del cuerpo). */
const MANCHAS_EN = [
  { x: 108, y: 182 },
  { x: 133, y: 186 },
  { x: 118, y: 224 },
  { x: 128, y: 160 },
];

export function EscenaBano({ e, hacer, onCerrar }: { e: Estado; hacer: Hacer; onCerrar: () => void }) {
  const [abajo, setAbajo] = useState(false);
  const b = e.bano;
  const pestillo = e.puerta.estado === 'seguro' && e.puerta.lugar === e.lugar;
  const vapor = Math.round(b.vapor);
  const empanado = vapor > 25 && !b.hueco;
  const cerca = elCerca(e);
  const tapado = b.ducha && tapaRuido(e) >= 0.5 && !b.entreabierta;
  const otro = nombreDelOtro(e);
  const sucia = e.rastros.olor > 5 || e.cuerpo.manchas > 0 || e.cuerpo.cara || sinBano(e);
  const adentro = e.cuerpo.adentro > 0;
  const n = (t: string) => t.replaceAll('{n}', e.nombre).replaceAll('{p}', otro);
  const accion = (a: AccionBano) => hacer((s) => accionBano(s, a));

  const controles: { a: AccionBano; g: Glifo; on: boolean; txt: string; estado: string }[] = [
    { a: 'ducha', g: 'regadera', on: b.ducha, txt: BANO_DIBUJO.regadera, estado: b.ducha ? BANO_DIBUJO.abierta : BANO_DIBUJO.cerrada },
    { a: 'pestillo', g: 'pestillo', on: pestillo, txt: BANO_DIBUJO.pestillo, estado: pestillo ? BANO_DIBUJO.puesto : BANO_DIBUJO.sinPoner },
    { a: 'hueco', g: 'espejo', on: b.hueco, txt: BANO_DIBUJO.espejo, estado: empanado ? BANO_DIBUJO.empanado : BANO_DIBUJO.limpio },
    { a: 'entreabierta', g: 'puerta', on: b.entreabierta, txt: BANO_DIBUJO.puerta, estado: b.entreabierta ? BANO_DIBUJO.entreabierta : BANO_DIBUJO.cerrada },
    { a: 'decir', g: 'voz', on: false, txt: BANO_DIBUJO.decir, estado: BANO_DIBUJO.aviso },
  ];

  if (abajo)
    return (
      <LavadoIntimo
        adentro={e.cuerpo.adentro}
        otro={otro}
        nombreEl={e.nombre}
        elCerca={cerca}
        tapado={tapado}
        ducha={b.ducha}
        onSalir={(r) => {
          setAbajo(false);
          hacer((s) => lavarseAdentro(s, r));
        }}
      />
    );

  return (
    <div className={styles.bano} role="dialog" aria-label={BANO_DIBUJO.titulo}>
      <div className={styles.banoCab}>
        <h2>{BANO_DIBUJO.titulo}</h2>
        <button type="button" className={styles.salir} onClick={onCerrar}>
          {BANO_DIBUJO.salir}
        </button>
      </div>

      <div className={styles.estados}>
        <span className={styles.estado}>{BANO_DIBUJO.vapor.replace('{v}', String(vapor))}</span>
        {cerca && <span className={cn(styles.estado, styles.estadoAviso)}>{n(BANO_DIBUJO.elCerca)}</span>}
        {cerca && <span className={cn(styles.estado, tapado ? styles.estadoBien : styles.estadoAviso)}>{tapado ? BANO_DIBUJO.conVapor : BANO_DIBUJO.sinVapor}</span>}
      </div>

      <div className={styles.banoEscena}>
        <svg viewBox="0 0 360 440" role="img" aria-label={BANO_DIBUJO.titulo}>
          <defs>
            <pattern id="azulejo" width="30" height="30" patternUnits="userSpaceOnUse">
              <rect width="30" height="30" fill="#cfe2e8" />
              <path d="M30 0H0V30" fill="none" stroke="#a9c3cc" strokeWidth="1.5" />
            </pattern>
            <linearGradient id="vidrio" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="1" stopColor="#9fd3ea" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <rect width="360" height="440" fill="url(#azulejo)" />
          <rect y="400" width="360" height="40" fill="#8fa7b1" />

          {/* la puerta (se toca para entreabrirla) y su pestillo */}
          <g className={styles.tocable} onClick={() => accion('entreabierta')}>
            <rect x="6" y="112" width="74" height="290" fill="#3b2a20" />
            {b.entreabierta ? (
              <>
                <rect x="10" y="116" width="66" height="286" fill="#14100c" />
                <path d="M10 116l26 8v270l-26 8z" fill="#8a5a3a" />
              </>
            ) : (
              <>
                <rect x="10" y="116" width="66" height="286" fill="#8a5a3a" />
                <rect x="18" y="130" width="50" height="110" rx="2" fill="#7a4e32" />
                <rect x="18" y="256" width="50" height="132" rx="2" fill="#7a4e32" />
                <circle cx="66" cy="262" r="4" fill="#c9a24a" />
              </>
            )}
          </g>
          <g className={styles.tocable} onClick={() => accion('pestillo')}>
            <rect x="58" y="226" width="16" height="10" rx="3" fill={pestillo ? '#34c759' : '#c9a24a'} stroke="#5a4316" />
            <rect x={pestillo ? 64 : 50} y="229" width="12" height="4" rx="2" fill="#5a4316" />
          </g>

          {/* el lavabo y el espejo que se empaña */}
          <rect x="100" y="250" width="78" height="14" rx="4" fill="#f4f7f8" />
          <path d="M108 264h62l-8 26h-46z" fill="#e2eaec" />
          <rect x="135" y="232" width="6" height="18" rx="2" fill="#b9c3c7" />
          <g className={styles.tocable} onClick={() => accion('hueco')}>
            <rect x="104" y="110" width="70" height="104" rx="8" fill="#c9a24a" />
            <rect x="109" y="115" width="60" height="94" rx="6" fill="#9fc3d3" />
            <path d="M118 128l18-8M114 150l40-26" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" />
            {empanado && <rect x="109" y="115" width="60" height="94" rx="6" fill="#eef3f5" opacity={Math.min(0.9, vapor / 100)} />}
            {b.hueco && vapor > 25 && (
              <>
                <rect x="109" y="115" width="60" height="94" rx="6" fill="#eef3f5" opacity={Math.min(0.9, vapor / 100)} />
                <ellipse cx="139" cy="160" rx="20" ry="26" fill="#9fc3d3" />
                <circle cx="139" cy="156" r="9" fill="#f4cfb0" />
                <path d="M131 152q8-10 16 0" fill="#33201a" />
              </>
            )}
          </g>

          {/* la regadera: la cabeza se toca */}
          <rect x="196" y="40" width="160" height="362" fill="url(#vidrio)" stroke="#e6f3f8" strokeWidth="2" />
          <path d="M340 20v22h-26" stroke="#9aa7ad" strokeWidth="6" fill="none" strokeLinecap="round" />
          <g className={styles.tocable} onClick={() => accion('ducha')}>
            <path d="M282 44h48q0-14-24-14t-24 14z" fill={b.ducha ? '#7ac4ee' : '#b9c3c7'} stroke="#6f7c82" strokeWidth="2" />
            <circle cx="306" cy="38" r="22" fill="transparent" />
          </g>
          {b.ducha &&
            [288, 296, 304, 312, 320, 328].map((x, i) => (
              <path key={x} d={`M${x} 48L${x + (i - 2.5) * 7} 396`} stroke="#bfe6ff" strokeOpacity="0.75" strokeWidth="1.6" strokeDasharray="12 12" className={styles.chorro} />
            ))}

          {/* tú en la regadera */}
          <svg x="214" y="92" width="134" height="304" viewBox="22 18 196 440">
            <Cuerpo g={gesto(e.puerta.tocando ? 'nervios' : b.ducha ? 'ojoscerrados' : 'neutra')} ropa={ROPA_DESNUDA} pose={POSES[0]} />
            {MANCHAS_EN.slice(0, Math.min(MANCHAS_EN.length, e.cuerpo.manchas)).map((m) => (
              <ellipse key={`${m.x}`} cx={m.x} cy={m.y} rx="6" ry="4" fill="#f6f1e4" opacity="0.85" />
            ))}
            {e.cuerpo.cara && <ellipse cx="114" cy="100" rx="5" ry="3" fill="#f6f1e4" opacity="0.85" />}
            {adentro && <path d="M118 268q-2 16 -4 32" stroke="#f6f1e4" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />}
            {/* El punto rosa siempre se puede tocar; late fuerte solo si traes algo adentro. */}
            <g className={styles.puntoRosa} onClick={() => setAbajo(true)} role="button" aria-label={BANO_DIBUJO.ahiAbajo} opacity={adentro ? 1 : 0.55}>
              <circle cx="120" cy="264" r="12" fill="#ff4f8b" opacity="0.6" />
              <circle cx="120" cy="264" r="5" fill="#ff4f8b" stroke="#fff" strokeWidth="1.5" />
            </g>
          </svg>

          {/* el vapor */}
          {vapor > 5 && (
            <g opacity={Math.min(0.85, vapor / 110)} className={styles.vapor}>
              <ellipse cx="270" cy="120" rx="90" ry="40" fill="#fff" />
              <ellipse cx="180" cy="80" rx="120" ry="34" fill="#fff" opacity="0.7" />
              <ellipse cx="90" cy="60" rx="110" ry="30" fill="#fff" opacity="0.5" />
            </g>
          )}
        </svg>
      </div>

      <div className={styles.controles}>
        {controles.map((c) => (
          <button key={c.a} type="button" className={cn(styles.control, c.on && styles.controlOn)} onClick={() => accion(c.a)}>
            <span className={styles.controlIco}>
              <GlifoCasa g={c.g} size={24} />
            </span>
            {c.txt}
            <small>{c.estado}</small>
          </button>
        ))}
      </div>

      <div className={styles.accionesBano}>
        <button type="button" className={cn(styles.boton, sucia && styles.botonFuerte)} disabled={!sucia} onClick={() => hacer((s) => limpiar(s, 'banar'))}>
          <GlifoCasa g="jabon" size={22} />
          <span>
            {sucia ? BANO_DIBUJO.banarte : BANO_DIBUJO.yaLimpia}
            {sucia && <small>{BANO_DIBUJO.banarteDetalle}</small>}
          </span>
        </button>
        <button type="button" className={cn(styles.boton, adentro && styles.botonOn)} onClick={() => setAbajo(true)}>
          <GlifoCasa g="gotas" size={22} />
          <span>
            {BANO_DIBUJO.ahiAbajo}
            <small>{adentro ? n(BANO_DIBUJO.ahiAbajoDetalle) : BANO_DIBUJO.ahiAbajoSolo}</small>
          </span>
        </button>
      </div>
    </div>
  );
}
