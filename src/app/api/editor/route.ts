import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

/**
 * API del editor (/editor). Lee y guarda archivos de `src/juego` directo en el disco.
 *
 * Solo funciona con `npm run dev`: en producción (Vercel) el disco es de solo lectura y
 * además nadie de fuera debería poder reescribir el código del juego.
 *
 *   GET  /api/editor                  → lista de archivos editables
 *   GET  /api/editor?archivo=ruta     → contenido de un archivo
 *   PUT  /api/editor { archivo, contenido } → lo guarda (con copia en `.respaldos/`)
 */

export const dynamic = 'force-dynamic';

const RAIZ = process.cwd();
const JUEGO = path.join(RAIZ, 'src', 'juego');
const RESPALDOS = path.join(RAIZ, '.respaldos');
const EXT = new Set(['.ts', '.tsx', '.json', '.css']);
const MAX = 2_000_000;

const soloDev = () =>
  process.env.NODE_ENV !== 'development'
    ? NextResponse.json({ error: 'El editor solo guarda con `npm run dev` (en tu compu).' }, { status: 403 })
    : null;

/** Convierte `src/juego/...` en ruta absoluta y se asegura de que no se salga de `src/juego`. */
function resolver(rel: string | null): string | null {
  if (!rel) return null;
  const abs = path.resolve(RAIZ, rel);
  const dentro = path.relative(JUEGO, abs);
  if (dentro.startsWith('..') || path.isAbsolute(dentro)) return null;
  if (!EXT.has(path.extname(abs))) return null;
  return abs;
}

async function listar(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await listar(abs)));
    else if (EXT.has(path.extname(e.name))) out.push(path.relative(RAIZ, abs).split(path.sep).join('/'));
  }
  return out.sort();
}

export async function GET(req: Request) {
  const bloqueo = soloDev();
  if (bloqueo) return bloqueo;
  const rel = new URL(req.url).searchParams.get('archivo');
  if (!rel) return NextResponse.json({ archivos: await listar(JUEGO) });
  const abs = resolver(rel);
  if (!abs) return NextResponse.json({ error: 'Ese archivo no se puede abrir desde el editor.' }, { status: 400 });
  try {
    return NextResponse.json({ archivo: rel, contenido: await fs.readFile(abs, 'utf8') });
  } catch {
    return NextResponse.json({ error: 'No existe.' }, { status: 404 });
  }
}

export async function PUT(req: Request) {
  const bloqueo = soloDev();
  if (bloqueo) return bloqueo;
  let body: { archivo?: unknown; contenido?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Cuerpo inválido.' }, { status: 400 });
  }
  const rel = typeof body.archivo === 'string' ? body.archivo : null;
  const contenido = typeof body.contenido === 'string' ? body.contenido : null;
  const abs = resolver(rel);
  if (!abs || contenido === null) return NextResponse.json({ error: 'Archivo o contenido inválido.' }, { status: 400 });
  if (contenido.length > MAX) return NextResponse.json({ error: 'Demasiado grande.' }, { status: 413 });
  if (abs.endsWith('.json')) {
    try {
      JSON.parse(contenido);
    } catch (err) {
      return NextResponse.json({ error: `JSON inválido: ${err instanceof Error ? err.message : String(err)}` }, { status: 400 });
    }
  }

  // Copia de lo que había, por si te arrepientes.
  try {
    const antes = await fs.readFile(abs, 'utf8');
    if (antes === contenido) return NextResponse.json({ ok: true, sinCambios: true });
    const sello = new Date().toISOString().replace(/[:.]/g, '-');
    const destino = path.join(RESPALDOS, `${path.relative(JUEGO, abs).split(path.sep).join('__')}.${sello}`);
    await fs.mkdir(RESPALDOS, { recursive: true });
    await fs.writeFile(destino, antes, 'utf8');
  } catch {
    // archivo nuevo: no hay nada que respaldar
  }

  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, contenido, 'utf8');
  return NextResponse.json({ ok: true });
}
