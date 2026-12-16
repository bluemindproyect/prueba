'use client';

import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { tick } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';

/**
 * El reloj: cuatro segundos reales son un minuto del juego, también durante el acto (que pasa en
 * el mismo cuarto): él sigue su rutina, escribe y toca la puerta. Solo se detiene en pausa.
 */
export function useReloj(listo: boolean, quieto: boolean, ritmo: number, setE: Dispatch<SetStateAction<Estado>>) {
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
}

/** Pantalla completa del navegador, si el aparato la permite. */
export function usePantallaCompleta() {
  const [puede, setPuede] = useState(false);
  const [activa, setActiva] = useState(false);
  useEffect(() => {
    setPuede(typeof document !== 'undefined' && !!document.fullscreenEnabled);
    const alCambiar = () => setActiva(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', alCambiar);
    return () => document.removeEventListener('fullscreenchange', alCambiar);
  }, []);
  const alternar = () => {
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };
  return { puede, activa, alternar };
}

/** Algo que se muestra unos segundos y luego se va solo cada vez que cambia `llave`. */
export function useVisibleUnRato(llave: unknown, ms: number): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), ms);
    return () => window.clearTimeout(id);
  }, [llave, ms]);
  return visible;
}

/** Quita algo (un globo, una tarjeta) después de un rato. */
export function useQuitarDespues<T>(valor: T | null, quitar: (v: null) => void, ms: number) {
  useEffect(() => {
    if (!valor) return;
    const id = window.setTimeout(() => quitar(null), ms);
    return () => window.clearTimeout(id);
  }, [valor, quitar, ms]);
}
