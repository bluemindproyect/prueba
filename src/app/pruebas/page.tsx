import type { Metadata } from 'next';
import { EscenaDePrueba } from '@/juego';

export const metadata: Metadata = { title: 'Pruebas · A Sus Espaldas' };

/** Página /pruebas: él y ella como se ven en el juego, moviéndose según la acción que elijas. */
export default function Page() {
  return <EscenaDePrueba />;
}
