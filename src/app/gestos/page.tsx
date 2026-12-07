import type { Metadata } from 'next';
import { GaleriaDeGestos } from '@/juego';

export const metadata: Metadata = { title: 'Gestos · A Sus Espaldas' };

export default function Page() {
  return <GaleriaDeGestos />;
}
