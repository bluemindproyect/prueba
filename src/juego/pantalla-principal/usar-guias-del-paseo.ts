'use client';

import { useEffect } from 'react';
import { mostrarGuia, pausarGuias, yaVista } from '../ui/guia-tutorial';
import { GUIA_BOLITA, GUIA_CERRAR, GUIA_INICIO, GUIA_SIGUE } from '../datos/textos-guia-paseo';

/**
 * Cuándo sale cada parte del tutorial: al entrar la primera vez, cuando alguien te sigue, cuando
 * puedes cerrar la puerta y con la primera bolita. Cada una sale una sola vez.
 */
interface Datos {
  listo: boolean;
  /** con él a punto de entrar o a media escena, ninguna guía se pone encima */
  sinGuias: boolean;
  /** quien te sigue (id y nombre) */
  sigue: { id: string; nombre: string } | null;
  puedeCerrarAhora: boolean;
  enCurso: boolean;
  bolitaId: string | null;
  bloqueado: boolean;
}

export function useGuiasDelPaseo({ listo, sinGuias, sigue, puedeCerrarAhora, enCurso, bolitaId, bloqueado }: Datos) {
  useEffect(() => {
    if (!listo || yaVista('paseo-inicio')) return;
    const id = window.setTimeout(() => mostrarGuia(GUIA_INICIO, { id: 'paseo-inicio' }), 700);
    return () => window.clearTimeout(id);
  }, [listo]);

  useEffect(() => pausarGuias(sinGuias), [sinGuias]);

  const sigueId = sigue?.id ?? null;
  const sigueNombre = sigue?.nombre ?? 'Él';
  useEffect(() => {
    if (!sigueId || puedeCerrarAhora || yaVista('paseo-sigue')) return;
    const paso = { ...GUIA_SIGUE, texto: GUIA_SIGUE.texto.replaceAll('{nombre}', sigueNombre) };
    const id = window.setTimeout(() => mostrarGuia([paso], { id: 'paseo-sigue' }), 900);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sigueId, puedeCerrarAhora]);

  useEffect(() => {
    if (!puedeCerrarAhora || enCurso || yaVista('paseo-cerrar')) return;
    const id = window.setTimeout(() => mostrarGuia([GUIA_CERRAR], { id: 'paseo-cerrar' }), 500);
    return () => window.clearTimeout(id);
  }, [puedeCerrarAhora, enCurso]);

  useEffect(() => {
    if (!listo || !bolitaId || bloqueado || yaVista('paseo-bolita')) return;
    const id = window.setTimeout(() => mostrarGuia([GUIA_BOLITA], { id: 'paseo-bolita' }), 600);
    return () => window.clearTimeout(id);
  }, [listo, bolitaId, bloqueado]);
}

/** Abre la guía completa otra vez (desde el menú o el botón «?»). */
export function verGuiaOtraVez() {
  window.setTimeout(() => mostrarGuia(GUIA_INICIO), 250);
}
