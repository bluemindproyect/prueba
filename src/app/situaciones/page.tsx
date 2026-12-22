import type { Metadata } from 'next';
import ProbadorDeEscenas from '@/juego/pruebas/probador-de-escenas';

export const metadata: Metadata = { title: 'Situaciones · A Sus Espaldas' };

/** Página /situaciones: cada escena propia, sola, tal como sale en el juego. `?id=1.06` abre una directo. */
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <ProbadorDeEscenas inicial={id} />;
}
