// Une los textos del borrador con lo que hace cada situación y escribe los archivos del juego
// (src/juego/datos/situaciones-*.ts). Se corre una vez: después, la fuente son esos archivos.
//   node base-de-datos/situaciones/armar-datos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACCION_1 } from '../borrador-acciones/situaciones-1.mjs';
import { ACCION_5 } from '../borrador-acciones/situaciones-5.mjs';
import { ACCION_9 } from '../borrador-acciones/situaciones-9.mjs';
import { ACCION_10 } from '../borrador-acciones/situaciones-10.mjs';
import { ACCION_3, ACCION_19, ACCION_36 } from '../borrador-acciones/cambios-negativas.mjs';
import { GRUPOS } from '../borrador-acciones/negativas.mjs';
import { SPEC_1 } from './spec-1.mjs';
import { SPEC_3, SPEC_5, SPEC_9 } from './spec-3-5-9.mjs';
import { SPEC_10, SPEC_19 } from './spec-10-19.mjs';
import { SPEC_OTRAS } from './spec-otras.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const DATOS = path.join(aqui, '../../src/juego/datos');
const tipos = fs.readFileSync(path.join(DATOS, 'situaciones-tipos.ts'), 'utf8');
const idsDe = (desde, hasta) => {
  const a = tipos.indexOf(desde);
  const b = tipos.indexOf(hasta, a);
  return new Set([...tipos.slice(a, b).matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1]));
};
const TRIGGERS = idsDe('export const TRIGGERS', '];\n\n/* ---------- la situación');
const MARCAS = idsDe('export const MARCAS', '];\n\n/* ---------- lo que deja');
const MOMENTOS = idsDe('export const MOMENTOS', '];\n\nexport const LUGARES_GRUPO');
const LUGARES = idsDe('export const LUGARES_GRUPO', '];\n\n/* ---------- triggers');

const cod = (a, n) => `${a}.${String(n).padStart(2, '0')}`;
const errores = [];
const out = [];

/** Une un texto del borrador con su estructura. */
function unir(id, accion, bloque, x, spec) {
  if (!spec) {
    errores.push(`${id}: no tiene estructura`);
    return;
  }
  const s = {
    id,
    accion,
    bloque,
    titulo: x.t,
    momento: x.m,
    ...(x.sen ? { senal: x.sen } : {}),
    trigger: x.tr,
    input: x.in,
    output: x.out,
    recursos: x.rec,
    tipo: spec.tipo ?? 'acto',
    otro: spec.otro,
    ...(spec.rasgo ? { rasgo: spec.rasgo } : {}),
    ...(spec.primera ? { primera: true } : {}),
    cuando: spec.cuando,
    opciones: spec.ops,
    momentoGrupo: spec.mom,
    lugarGrupo: spec.lug,
    falta: spec.falta ?? [],
  };
  for (const c of s.cuando) if (!TRIGGERS.has(c)) errores.push(`${id}: trigger desconocido «${c}»`);
  if (!MOMENTOS.has(s.momentoGrupo)) errores.push(`${id}: momento desconocido «${s.momentoGrupo}»`);
  if (!LUGARES.has(s.lugarGrupo)) errores.push(`${id}: lugar desconocido «${s.lugarGrupo}»`);
  if (!s.otro) errores.push(`${id}: falta «otro»`);
  for (const k of ['titulo', 'momento', 'trigger', 'input', 'output', 'recursos']) if (!s[k]) errores.push(`${id}: falta ${k}`);
  if (s.tipo !== 'en-el-acto' && !s.opciones.length) errores.push(`${id}: sin opciones`);
  const revisar = (ops, donde) => {
    const vistos = new Set();
    for (const o of ops) {
      if (vistos.has(o.id)) errores.push(`${id}: opción repetida «${o.id}» en ${donde}`);
      vistos.add(o.id);
      const efectos = (lista) => {
        for (const f of lista) {
          if ((f.k === 'marca' || f.k === 'quita') && !MARCAS.has(f.id)) errores.push(`${id}: señal desconocida «${f.id}»`);
          if (f.k === 'azar') (efectos(f.si), efectos(f.no));
          if (f.k === 'acto') {
            if (f.despues) efectos(f.despues);
            if (f.luego) revisar(f.luego, `${donde}>${o.id}>acto`);
          }
        }
      };
      efectos(o.hace);
      if (o.luego) revisar(o.luego, `${donde}>${o.id}`);
    }
  };
  revisar(s.opciones, 'raíz');
  out.push(s);
}

function deBorrador(A, n, SPEC) {
  let i = 0;
  for (const b of A.bloques) for (const it of b.items) unir(cod(n, ++i), n, b.nombre, it, SPEC[cod(n, i)]);
}

deBorrador(ACCION_1, 1, SPEC_1);

// Acción 3: una situación por cada forma de mandarlo.
ACCION_3.opciones.forEach((o, i) => {
  const id = cod(3, i + 1);
  const spec = SPEC_3[id];
  if (spec) spec.ops = spec.ops.map((p) => ({ ...p, texto: o.dice, detalle: `${o.min} minutos.` }));
  unir(
    id,
    3,
    o.existe ? 'Las que ya existían' : 'Las nuevas',
    { t: o.t, m: `${o.dice} ${o.nota}`, tr: ACCION_3.ficha.tr, in: `Eliges «${o.t}».`, out: `Él se va ${o.min} minutos. ${o.nota}`, rec: o.existe ? 'Ya existe en el juego.' : 'Nuevo: esta forma de mandarlo.' },
    spec,
  );
});

deBorrador(ACCION_5, 5, SPEC_5);
deBorrador(ACCION_9, 9, SPEC_9);
deBorrador(ACCION_10, 10, SPEC_10);

// Acción 19: una situación por cada quién es el segundo.
const S19 = SPEC_19(ACCION_19.reacciones);
ACCION_19.reacciones.forEach((r, i) => {
  const id = cod(19, i + 1);
  const quien = r.quien.charAt(0).toLowerCase() + r.quien.slice(1);
  unir(id, 19, 'El segundo del día', { t: `El segundo es ${quien}`, m: r.sin, tr: `${ACCION_19.ficha.tr} El segundo es ${quien}.`, in: ACCION_19.ficha.in, out: `${ACCION_19.ficha.out} ${r.conoce}`, rec: ACCION_19.ficha.rec }, S19[id]);
});

// Las demás: traen sus textos en la misma ficha (la 36 los toma del borrador).
for (const [id, spec] of Object.entries(SPEC_OTRAS)) {
  const accion = Number(id.split('.')[0]);
  const x = id === '36.01' ? { bloque: 'Cuando él llega antes', t: 'Meterte al baño con el otro y abrir la regadera', ...ACCION_36.ficha } : spec.x;
  unir(id, accion, x.bloque, x, spec);
}

if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}

/* ---------- las 80 acciones y qué se decidió ---------- */

const NOMBRES = GRUPOS.flatMap((g) => g.acciones.map((nombre) => ({ nombre, grupo: g.nombre })));
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const APROBADAS = new Set([1, 3, 5, 9, 10, 19, 31, 32, 36, 37, 38, ...rango(41, 50), 59, 60, 71, 72, 79]);
const DESCARTADAS = new Set([...rango(51, 58), ...rango(61, 70)]);
const NUEVOS = { 3: 'Hacer que él tenga que hacer algo, para que deje la habitación libre.', 5: 'Coger con otro en el coche.', 36: 'Cuando él llega antes: meterte al baño con el otro y abrir la regadera.' };
const NOTAS = {
  1: 'En cualquier situación. Va con su lista.',
  3: 'Ahora es «hacer que él tenga que hacer algo». La 8 es una de sus opciones.',
  5: 'Ahora es «en el coche», a secas. Va con su lista.',
  8: 'Quedó como una opción dentro de la 3.',
  9: 'Va con su lista.',
  10: 'Cada llegada es distinta.',
  19: 'Con quien sea. Cambia cómo reacciona el segundo.',
  36: 'Solo cuando él llega antes y hay que esconderse.',
};
const cuantas = (n) => out.filter((s) => s.accion === n).length;
const ACCIONES = NOMBRES.map(({ nombre, grupo }, i) => {
  const n = i + 1;
  const estado = n === 8 ? 'unida' : APROBADAS.has(n) ? 'aprobada' : DESCARTADAS.has(n) ? 'descartada' : 'sin-respuesta';
  const nota = NOTAS[n] ?? (estado === 'aprobada' ? 'Igual que estaba.' : estado === 'descartada' ? (n >= 61 ? 'Prefieres que él no sepa nada.' : 'De los rastros solo quedaron la 59 y la 60.') : 'Todavía no dices si sí o no.');
  return { n, nombre: NUEVOS[n] ?? nombre, grupo, estado, nota, situaciones: cuantas(n) };
});

/* ---------- escribir ---------- */

const esId = (k) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(k);
const cad = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
function ts(v, sangria = '') {
  if (typeof v === 'string') return cad(v);
  if (typeof v !== 'object' || v === null) return String(v);
  const dentro = sangria + '  ';
  if (Array.isArray(v)) {
    if (!v.length) return '[]';
    const plano = `[${v.map((x) => ts(x, dentro)).join(', ')}]`;
    return plano.length + sangria.length <= 150 && !plano.includes('\n') ? plano : `[\n${v.map((x) => dentro + ts(x, dentro)).join(',\n')},\n${sangria}]`;
  }
  const pares = Object.entries(v).map(([k, x]) => [esId(k) ? k : cad(k), x]);
  const plano = `{ ${pares.map(([k, x]) => `${k}: ${ts(x, dentro)}`).join(', ')} }`;
  return plano.length + sangria.length <= 150 && !plano.includes('\n') ? plano : `{\n${pares.map(([k, x]) => `${dentro}${k}: ${ts(x, dentro)}`).join(',\n')},\n${sangria}}`;
}

const ARCHIVOS = [
  { archivo: 'situaciones-accion-1.ts', nombre: 'SITUACIONES_1', de: [1], que: 'Acción 1 · Coger con otro, en cualquier situación (51)' },
  { archivo: 'situaciones-accion-3-5-9.ts', nombre: 'SITUACIONES_3_5_9', de: [3, 5, 9], que: 'Acciones 3 (mandarlo a hacer algo), 5 (en el coche) y 9 (a medianoche)' },
  { archivo: 'situaciones-accion-10-19.ts', nombre: 'SITUACIONES_10_19', de: [10, 19], que: 'Acción 10 (llegar de madrugada: 30 llegadas) y 19 (dos el mismo día)' },
  { archivo: 'situaciones-otras.ts', nombre: 'SITUACIONES_OTRAS', de: null, que: 'Las demás acciones aprobadas y los preparativos' },
];
const usados = new Set(ARCHIVOS.flatMap((a) => a.de ?? []));
for (const a of ARCHIVOS) {
  const lista = out.filter((s) => (a.de ? a.de.includes(s.accion) : !usados.has(s.accion)));
  const cuerpo = lista.map((s) => '  ' + ts(s, '  ')).join(',\n');
  fs.writeFileSync(
    path.join(DATOS, a.archivo),
    `/**\n * ${a.que}.\n * Cada una trae su texto (momento, trigger, input, output, recursos) y lo que el juego ejecuta\n * (\`cuando\` y \`opciones\`). Los tipos están en \`situaciones-tipos.ts\`.\n */\nimport type { SituacionNeg } from './situaciones-tipos';\n\nexport const ${a.nombre}: readonly SituacionNeg[] = [\n${cuerpo},\n];\n`,
  );
  console.log(a.archivo, lista.length);
}
fs.writeFileSync(
  path.join(DATOS, 'situaciones-acciones.ts'),
  `/**\n * Las 80 acciones negativas y qué se decidió con cada una.\n */\nimport type { AccionNeg } from './situaciones-tipos';\n\nexport const ACCIONES_NEG: readonly (AccionNeg & { situaciones: number })[] = [\n${ACCIONES.map((a) => '  ' + ts(a, '  ')).join(',\n')},\n];\n`,
);
console.log('total', out.length, '· acciones', ACCIONES.length, '· aprobadas', ACCIONES.filter((a) => a.estado === 'aprobada').length);
