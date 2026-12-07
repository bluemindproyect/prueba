import type { Metadata } from 'next';
import { PantallaTusPalabras } from '@/juego';

export const metadata: Metadata = { title: 'Tus palabras · A Sus Espaldas' };

export default function Page() {
  return <PantallaTusPalabras />;
}
