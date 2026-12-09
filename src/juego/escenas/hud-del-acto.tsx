'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import styles from '../juego-principal.module.css';

/**
 * El HUD del acto: lo que se dice va en burbujas sobre la cabeza de quien lo dice, lo que piensas
 * en una nube sobre la tuya, y los controles son píldoras chicas que abren un selector. Nada
 * de esto ocupa la escena: las burbujas flotan y los selectores solo se ven mientras eliges.
 */

export type Quien = 'el' | 'ella';
export interface Dicho {
  quien: Quien;
  texto: string;
}

/** Señas de que lo que va entre «» lo dices tú (segunda persona). */
const DE_ELLA = /\b(le dices|dices|susurras|jadeas|gimes|le pides|pides|ruegas|gritas|sueltas|te sale|se te escapa|con la voz rota|tu voz|le jadeas|le ruegas|le susurras|le gritas|le respondes|respondes|contestas|le contestas)\b/i;
/** Señas de que lo dice él. */
const DE_EL = /\b(él|te dice|te pide|te susurra|te gruñe|gruñe|te jadea|se queja|te pregunta|te ruega|le sale)\b/i;

/**
 * Parte una línea en lo que se narra y lo que se dice: lo de entre «» sale en burbujas, y el resto
 * queda como narración corta. Quién lo dice se saca de lo que va justo antes.
 */
export function partirLinea(linea: string, nombreEl: string): { narra: string; dichos: Dicho[] } {
  const dichos: Dicho[] = [];
  let narra = '';
  let ultimo = 0;
  const re = /«([^»]+)»/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(linea))) {
    const antes = linea.slice(ultimo, m.index);
    narra += antes;
    const deEl = DE_EL.test(antes) || (nombreEl !== '' && antes.includes(nombreEl));
    dichos.push({ quien: !deEl && DE_ELLA.test(antes) ? 'ella' : 'el', texto: m[1] });
    ultimo = m.index + m[0].length;
  }
  narra += linea.slice(ultimo);
  narra = narra
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s—,.:]+|[\s—,:]+$/g, '')
    .trim();
  return { narra, dichos };
}

/** Una burbuja de diálogo (o la nube de lo que piensas) sobre un punto de la ventana. */
export function Burbuja({ x, y, quien, texto, piensa = false, lado = 0 }: { x: number; y: number; quien: Quien; texto: string; piensa?: boolean; lado?: -1 | 0 | 1 }) {
  const vw = typeof window === 'undefined' ? 390 : window.innerWidth;
  const w = Math.min(230, vw * 0.64);
  // si hay dos, una se recarga a la izquierda de su cabeza y la otra a la derecha
  const ideal = lado === -1 ? x - w + 34 : lado === 1 ? x - 34 : x - w / 2;
  const left = Math.max(8, Math.min(vw - w - 8, ideal));
  const cola = Math.max(14, Math.min(w - 14, x - left));
  return (
    <div
      key={texto}
      className={cn(styles.burbuja, quien === 'ella' ? styles.burbujaElla : styles.burbujaEl, piensa && styles.burbujaPiensa)}
      style={{ left, top: Math.max(96, y - 14), width: w, ['--cola' as string]: `${cola}px` }}
      aria-live="polite"
    >
      {piensa && <span aria-hidden>💭 </span>}
      {texto}
    </div>
  );
}

/** Una píldora del HUD que abre un selector (el selector lo dibuja quien la usa, arriba de la barra). */
export function Pildora({ children, abierto, onClick, disabled = false, alerta = false }: { children: ReactNode; abierto: boolean; onClick: () => void; disabled?: boolean; alerta?: boolean }) {
  return (
    <button type="button" className={cn(styles.pildora, abierto && styles.pildoraOn, alerta && styles.pildoraAlerta)} aria-expanded={abierto} onClick={onClick} disabled={disabled}>
      <span className={styles.pildoraTexto}>{children}</span>
      <span aria-hidden className={styles.pildoraFlecha}>
        ▾
      </span>
    </button>
  );
}

/** Un medidor delgado: cuánto le falta para venirse a uno de los dos. */
export function Medidor({ etiqueta, valor, limite, color, veces, icono, aria }: { etiqueta: string; valor: number; limite: number; color: string; veces: number; icono: string; aria: string }) {
  return (
    <div className={styles.medidor} role="meter" aria-label={aria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(valor)}>
      <span className={styles.medidorQuien}>{etiqueta}</span>
      <span className={styles.medidorBarra}>
        <i style={{ width: `${Math.min(100, valor)}%`, background: color }} />
        <b style={{ left: `${Math.min(100, limite)}%` }} />
      </span>
      <span className={styles.medidorVeces}>
        {icono}
        {veces}
      </span>
    </div>
  );
}
