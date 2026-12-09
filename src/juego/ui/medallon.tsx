'use client';

import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as EventoPuntero } from 'react';
import { NOMBRE_ACTIVIDAD } from '../datos/textos-rutina-puerta-cuerpo';
import { COLOR_ANIMO } from '../datos/textos-telefono-contactos-caso';
import { CIRCULO } from '../datos/textos-telefono-iphone';
import { MIN_POR_SEG, elFuera, fmt, tramoActual } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';
import type { Animo, Prefs } from '../reacciones/sistemas-estado';
import { ahora } from '../reacciones/sistemas-estado';
import { animoDe, margenEl } from '../reacciones/telefono';
import { cn } from '@/lib/cn';
import { CaraEl } from './telefono/comun';
import { Glifo, GLIFO_ACTIVIDAD } from './telefono/iconos';
import { sinLeerEl } from './telefono/telefono';
import styles from './medallon.module.css';

type Hacer = (f: (s: Estado) => Estado) => void;
const con = (t: string, e: Estado): string => t.replaceAll('{n}', e.nombre);
/** El aro baja sin saltos: cada minuto del juego se anima durante lo que dura ese minuto real. */
const CORRE = `stroke-dasharray ${(1 / MIN_POR_SEG).toFixed(2)}s linear`;

/* ---------- el color del tiempo que le queda ---------- */

type Tono = 'verde' | 'ambar' | 'rojo' | 'gris';
const COLOR_TONO: Record<Tono, string> = { verde: '#34c759', ambar: '#ff9f0a', rojo: '#ff3b30', gris: '#8a8a96' };
const NOTA_TONO: Record<Tono, number> = { verde: 660, ambar: 520, rojo: 360, gris: 0 };
const tonoDe = (k: number): Tono => (k > 0.5 ? 'verde' : k > 0.2 ? 'ambar' : 'rojo');

/** Un pitido corto cuando cambia de color (si el sonido está prendido). */
let audio: AudioContext | null = null;
function pitar(f: number) {
  if (!f || typeof window === 'undefined') return;
  try {
    audio = audio ?? new AudioContext();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = f;
    o.type = 'sine';
    g.gain.setValueAtTime(0.0001, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.25);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.27);
  } catch {
    // Sin audio (el navegador no deja): no pasa nada.
  }
}

/** Lo que queda de su tramo, de 0 a 1, y el tono. */
function tiempoDe(e: Estado): { k: number; min: number; tono: Tono; fijo: boolean } {
  const fijo = e.final === 'coma' || e.final === 'depresion';
  const m = margenEl(e);
  const k = fijo ? 1 : Math.max(0, Math.min(1, m.min / Math.max(1, m.total)));
  return { k, min: m.min, tono: fijo ? 'gris' : tonoDe(k), fijo };
}

/* =====================================================================
   EL CÍRCULO: solo el dibujo de lo que hace y un aro que se vacía
   ===================================================================== */

const ESQUINAS: Prefs['esquina'][] = ['ai', 'ad', 'bi', 'bd'];

export function Medallon({ e, hacer }: { e: Estado; hacer: Hacer }) {
  const [abierto, setAbierto] = useState<'corto' | 'largo' | null>(null);
  const [golpe, setGolpe] = useState(false);
  const [arrastre, setArrastre] = useState<{ x: number; y: number } | null>(null);
  const inicio = useRef<{ x: number; y: number; t: number; movio: boolean } | null>(null);
  const largo = useRef<number | null>(null);
  const tonoPrevio = useRef<Tono | null>(null);
  const { k, min, tono, fijo } = tiempoDe(e);

  useEffect(() => {
    if (!e.senal.golpe) return;
    setGolpe(true);
    const id = window.setTimeout(() => setGolpe(false), 520);
    return () => window.clearTimeout(id);
  }, [e.senal.golpe]);
  // Tocar lo abre 2 s; mantener, un poco más.
  useEffect(() => {
    if (!abierto) return;
    const id = window.setTimeout(() => setAbierto(null), abierto === 'largo' ? 3200 : 2000);
    return () => window.clearTimeout(id);
  }, [abierto]);
  // Un sonido por color.
  useEffect(() => {
    if (tonoPrevio.current && tonoPrevio.current !== tono && e.prefs.sonido) pitar(NOTA_TONO[tono]);
    tonoPrevio.current = tono;
  }, [tono, e.prefs.sonido]);

  // Si no está o está encerrado, el círculo no existe.
  if (elFuera(e) || e.encierro?.dentro) return null;
  const tr = tramoActual(e);
  if (!tr) return null;
  const color = COLOR_TONO[tono];
  const esquina = e.prefs.esquina;
  const pref = (p: Partial<Prefs>) => hacer((s) => ({ ...s, prefs: { ...s.prefs, ...p } }));

  // Reducido a un punto: tocarlo lo regresa.
  if (e.prefs.punto) {
    const pos: Record<Prefs['esquina'], React.CSSProperties> = {
      ai: { top: 'calc(env(safe-area-inset-top, 0px) + 9.4rem)', left: 6 },
      ad: { top: 'calc(env(safe-area-inset-top, 0px) + 9.4rem)', right: 6 },
      bi: { bottom: '7.4rem', left: 6 },
      bd: { bottom: '7.4rem', right: 6 },
    };
    return <button type="button" className={cn(styles.punto, tono === 'rojo' && styles.late)} style={{ ...pos[esquina], background: color, color }} aria-label={CIRCULO.punto} onClick={() => pref({ punto: false })} />;
  }

  const abajo = (ev: EventoPuntero<HTMLButtonElement>) => {
    ev.currentTarget.setPointerCapture(ev.pointerId);
    inicio.current = { x: ev.clientX, y: ev.clientY, t: Date.now(), movio: false };
    largo.current = window.setTimeout(() => {
      if (!inicio.current?.movio) setAbierto('largo');
      largo.current = null;
    }, 450);
  };
  const mueve = (ev: EventoPuntero<HTMLButtonElement>) => {
    const i = inicio.current;
    if (!i) return;
    if (!i.movio && Math.hypot(ev.clientX - i.x, ev.clientY - i.y) < 8) return;
    i.movio = true;
    if (largo.current) window.clearTimeout(largo.current);
    setArrastre({ x: ev.clientX, y: ev.clientY });
  };
  const arriba = (ev: EventoPuntero<HTMLButtonElement>) => {
    const i = inicio.current;
    inicio.current = null;
    const fueLargo = largo.current === null && !i?.movio;
    if (largo.current) {
      window.clearTimeout(largo.current);
      largo.current = null;
    }
    setArrastre(null);
    if (!i) return;
    if (!i.movio) {
      if (!fueLargo) setAbierto((x) => (x ? null : 'corto'));
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = ev.clientX;
    const y = ev.clientY;
    const dt = Math.max(1, Date.now() - i.t);
    const vx = (x - i.x) / dt;
    // Deslizarlo rápido hacia la orilla lo reduce a un punto.
    const haciaOrilla = (x < w / 2 && vx < -0.9) || (x >= w / 2 && vx > 0.9) || x < 18 || x > w - 18;
    const nueva = ESQUINAS[(y < h / 2 ? 0 : 2) + (x < w / 2 ? 0 : 1)];
    pref(haciaOrilla ? { punto: true, esquina: nueva } : { esquina: nueva });
  };

  const R = 26;
  const L = 2 * Math.PI * R;
  const aPunto = !fijo && min <= 3;
  const estilo: React.CSSProperties = arrastre ? { left: arrastre.x - 30, top: arrastre.y - 30, right: 'auto', bottom: 'auto' } : {};
  return (
    <>
      <span className={styles.borde} style={{ boxShadow: `inset 0 0 0 ${tono === 'rojo' ? 4 : 2}px ${color}${tono === 'rojo' ? 'aa' : '55'}` }} aria-hidden />
      <button
        type="button"
        className={cn(styles.medallon, !arrastre && styles[esquina], arrastre && styles.arrastrando, golpe && styles.golpe, !arrastre && aPunto && styles.tiembla, !arrastre && !aPunto && tono === 'rojo' && styles.late)}
        style={{ ...estilo, boxShadow: `0 0 0 2px ${color}55, 0 0 18px ${color}${tono === 'rojo' ? '88' : '33'}, 0 4px 14px rgba(0,0,0,0.5)` }}
        onPointerDown={abajo}
        onPointerMove={mueve}
        onPointerUp={arriba}
        onPointerCancel={() => {
          inicio.current = null;
          setArrastre(null);
        }}
        aria-label={con(CIRCULO.etiqueta, e)}
      >
        <svg className={styles.aro} viewBox="0 0 60 60" aria-hidden>
          <circle cx="30" cy="30" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
          <circle cx="30" cy="30" r={R} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(L * k).toFixed(1)} ${L.toFixed(1)}`} transform="rotate(-90 30 30)" style={{ transition: `${CORRE}, stroke 0.6s` }} />
        </svg>
        <Glifo id={GLIFO_ACTIVIDAD[tr.act ?? 'casa']} size={26} />
        {abierto && (
          <span className={styles.etiqueta}>
            {NOMBRE_ACTIVIDAD[tr.act ?? 'casa']}
            {abierto === 'largo' && (
              <small>
                {fijo ? CIRCULO.fijo : CIRCULO.quedan.replace('{m}', String(min))} · {fmt(tr.hace, e)}
              </small>
            )}
          </span>
        )}
      </button>
    </>
  );
}

/* =====================================================================
   SU BURBUJA: su cara del color de su ánimo y lo que hace, con cuenta atrás
   ===================================================================== */

export function BurbujaEl({ e, onAbrir }: { e: Estado; onAbrir: () => void }) {
  if (elFuera(e) || e.encierro?.dentro) return null;
  const tr = tramoActual(e);
  if (!tr) return null;
  const { k, min, tono, fijo } = tiempoDe(e);
  const fija = e.burbujaFija && e.burbujaFija.hasta > ahora(e) ? e.burbujaFija.color : null;
  const animo: Animo = fijo ? 'gris' : (fija ?? animoDe(e));
  const color = COLOR_ANIMO[animo];
  const celos = animo === 'naranja' || animo === 'rojo';
  // Con celos el aura se acorta: regresa antes de lo que dice su rutina.
  const aura = celos ? k * 0.6 : k;
  const n = sinLeerEl(e);
  const R = 13;
  const L = 2 * Math.PI * R;
  return (
    <button type="button" className={styles.burbuja} onClick={onAbrir} aria-label={con(CIRCULO.burbuja, e)}>
      <span className={cn(styles.cara, animo === 'ambar' && styles.sacude, animo === 'naranja' && styles.sacudeMas)} style={{ background: color }}>
        <CaraEl animo={animo} size={56} />
      </span>
      <span className={styles.insignia}>
        <svg className={styles.aura} viewBox="0 0 30 30" aria-hidden>
          <circle cx="15" cy="15" r={R} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="3" />
          <circle cx="15" cy="15" r={R} fill="none" stroke={COLOR_TONO[tono]} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(L * aura).toFixed(1)} ${L.toFixed(1)}`} transform="rotate(-90 15 15)" style={{ transition: CORRE }} />
        </svg>
        <span className={styles.insigniaFondo}>
          <Glifo id={GLIFO_ACTIVIDAD[tr.act ?? 'casa']} size={13} />
        </span>
      </span>
      {n > 0 && <span className={styles.globito}>{n}</span>}
    </button>
  );
}
