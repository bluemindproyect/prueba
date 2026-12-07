import type { Metadata } from 'next';
import { Juego } from '@/juego';

export const metadata: Metadata = { title: 'A Sus Espaldas · El paseo' };

export default function Page() {
  return <Juego />;
}
