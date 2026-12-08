import type { Metadata } from 'next';
import { EditorPanel } from '@/juego';

export const metadata: Metadata = { title: 'Editor · A Sus Espaldas' };

export default function Page() {
  return <EditorPanel />;
}
