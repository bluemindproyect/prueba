'use client';

import { useEffect, useState } from 'react';
import { OPCIONES_PUERTA } from '../datos/textos-rutina-puerta-cuerpo';
import { PUERTA_UI } from '../datos/textos-pantalla-sistemas';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import type { ModoAbrir } from '../reacciones/puerta';
import { abrir, mentirPuerta } from '../reacciones/puerta';
import { cobroDe } from '../reacciones/dinero';
import { PagoConDibujo } from './telefono/pago';
import { cn } from '@/lib/cn';
import styles from './sistemas-hud.module.css';

type Hacer = (f: (s: Estado) => Estado) => void;
const con = (t: string, e: Estado): string => t.replaceAll('{n}', e.nombre);

/* =====================================================================
   LAS SITUACIONES: un panel con opciones (pagar, cobro, cruce, prenda…)
   ===================================================================== */

export function PanelSituacion({ e, alto, encima, onElegir }: { e: Estado; alto?: boolean; encima?: boolean; onElegir: (id: string) => void }) {
  const s = e.situacion;
  if (!s) return null;
  // Pagar: lo que pagas dibujado y las formas de pago como tarjetas.
  if (s.tipo === 'pagar') {
    const c = cobroDe(s.datos);
    return (
      <div className={cn(styles.velo, alto && styles.veloAlto, encima && styles.veloEncima)}>
        <div className={styles.hoja} role="dialog" aria-label={s.titulo}>
          <h2 className={styles.hojaH}>{s.titulo}</h2>
          <div className={styles.opciones}>
            <PagoConDibujo e={e} cobro={c} onPagar={(f) => onElegir(f)} onCancelar={() => onElegir('cancelar')} />
          </div>
        </div>
      </div>
    );
  }
  // Con el teléfono abierto, el panel va por encima (pagar desde un chat, por ejemplo).
  return (
    <div className={cn(styles.velo, alto && styles.veloAlto, encima && styles.veloEncima)}>
      <div className={styles.hoja} role="dialog" aria-label={s.titulo}>
        <h2 className={styles.hojaH}>{s.titulo}</h2>
        <p className={styles.texto}>{s.texto}</p>
        <div className={styles.opciones}>
          {s.opciones.map((o) => (
            <button key={o.id} type="button" className={styles.op} disabled={o.off} onClick={() => onElegir(o.id)}>
              {o.texto}
              {o.detalle && <small>{o.detalle}</small>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   LA PUERTA: él toca y tú decides (encima de todo, también del momento)
   ===================================================================== */

const MODO: Partial<Record<keyof typeof OPCIONES_PUERTA, ModoAbrir>> = { abrirSucia: 'sucia', abrirDesnuda: 'desnuda', abrirLimpia: 'limpia', abrir: 'normal' };

export function PanelPuerta({ e, hacer, enActo }: { e: Estado; hacer: Hacer; enActo: boolean }) {
  const p = e.puerta;
  const [oculto, setOculto] = useState(false);
  useEffect(() => setOculto(false), [p.escalon]);
  if (!p.tocando) return null;
  if (oculto) return null;
  const ops: (keyof typeof OPCIONES_PUERTA)[] = enActo ? ['seguir', 'vistiendo', 'bano', 'abrirSucia', 'abrirDesnuda', 'abrirLimpia'] : ['esperar', 'vistiendo', 'bano', 'abrir'];
  const elegir = (k: keyof typeof OPCIONES_PUERTA) => {
    if (k === 'seguir' || k === 'esperar') return setOculto(true);
    if (k === 'vistiendo' || k === 'bano') return hacer((s) => mentirPuerta(s, k));
    const modo = MODO[k];
    if (modo) hacer((s) => abrir(s, modo));
  };
  return (
    <div className={cn(styles.puerta, styles.tiembla)} key={p.toques} role="dialog" aria-label="La puerta">
      <h3>{con(PUERTA_UI.titulo, e)}</h3>
      <p className={styles.sub}>
        {PUERTA_UI.escalon[Math.min(4, p.escalon)]} · {PUERTA_UI.anillo}
      </p>
      <div className={styles.barra}>
        <i style={{ width: `${100 - p.anillo}%`, background: p.escalon >= 3 ? '#d8323c' : '#e0a23a' }} />
      </div>
      <div className={styles.opciones} style={{ marginTop: '0.5rem' }}>
        {ops.map((k) => (
          <button key={k} type="button" className={styles.op} onClick={() => elegir(k)}>
            {OPCIONES_PUERTA[k].texto}
            <small>{OPCIONES_PUERTA[k].detalle}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
