'use client';

import type { Persona } from '../datos/datos-lugares-personas-y-tiempos';
import { elCerca } from '../reacciones/reacciones-del-mundo';
import type { Estado } from '../reacciones/reacciones-del-mundo';

/**
 * QUIÉN ESTÁ CERCA
 * La línea de abajo: con quién estás, quién te sigue o dónde anda él.
 */
interface Props {
  e: Estado;
  personaCerca: { p: Persona; hace: string } | null;
  juntoAEl: boolean;
  /** lo que él trae en la cabeza */
  piensa: string;
  sigue: Persona | null;
  puedeCerrarAhora: boolean;
  aquiEl: boolean;
  lugarPrivado: boolean;
  lugarEl: string;
  haceEl: string;
}

export function QuienEstaCerca(p: Props) {
  const { e } = p;
  if (p.personaCerca) {
    return (
      <>
        <b>{p.personaCerca.p.nombre}</b>
        <span>
          {p.personaCerca.p.pista} · {p.personaCerca.hace}
        </span>
      </>
    );
  }
  if (p.juntoAEl) {
    return (
      <>
        <b>♥ {e.nombre}</b>
        <span>«{p.piensa}»</span>
      </>
    );
  }
  if (p.sigue) {
    const pista = p.puedeCerrarAhora ? 'aquí pueden quedarse a solas' : p.aquiEl ? `${e.nombre} está aquí` : !p.lugarPrivado ? 'busca un lugar con 🔒' : 'aquí él podría verlos';
    return (
      <>
        <b>♥ {p.sigue.nombre} te sigue</b>
        <span>{pista}</span>
      </>
    );
  }
  if (p.aquiEl) {
    return (
      <span>
        {e.nombre} está aquí: {p.haceEl}.
      </span>
    );
  }
  return (
    <span>
      Él está en {p.lugarEl.toLowerCase()}: {p.haceEl}.{elCerca(e) ? ' Muy cerca de ti.' : ''}
    </span>
  );
}
