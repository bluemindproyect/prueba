/**
 * ÍNDICE DEL JUEGO "A Sus Espaldas · El paseo"
 * ============================================
 * Todo el juego se llama desde aquí. Las páginas de `src/app` solo importan de este archivo.
 *
 *   juego/
 *   ├─ index.ts                     ← este archivo: el mapa de todo
 *   ├─ ajustes/                     ← ⭐ TODO LO EDITABLE EN UN SOLO LUGAR
 *   │   ├─ ajustes.json                    poses de los monos, actos íntimos, tiempos, gestos, acciones, secuencias
 *   │   └─ ajustes.ts                      tipos y ayudas para leer el JSON
 *   ├─ editor/editor-panel.tsx      ← página /editor: edita ajustes.json con vista previa y guarda el código
 *   ├─ juego-principal.tsx          ← la pantalla del juego: une muñecos, escenario, reacciones y guardado
 *   ├─ pantalla-principal/          ← las piezas de la pantalla del juego
 *   │   ├─ ayudas.ts                       tipos, tablas y funciones chicas
 *   │   ├─ armar-gente.ts                  quién se dibuja en el cuarto
 *   │   ├─ armar-acciones.ts               qué botones salen (bolita y abajo)
 *   │   ├─ menu-del-paseo.tsx              el menú ☰
 *   │   ├─ quien-esta-cerca.tsx            la línea de abajo (quién está cerca)
 *   │   ├─ usar-guias-del-paseo.ts         cuándo sale cada parte del tutorial
 *   │   └─ usar-reloj-y-pantalla.ts        el reloj del juego, pantalla completa, lo que se va solo
 *   │
 *   ├─ cuerpo3d/                    ← EL CUERPO 3D de ella y de él (articulaciones, medidas, ropa, caras)
 *   │   └─ cuerpo-3d.ts                    lo usan `Cuerpo` y `CuerpoChico`; acepta las poses de siempre
 *   ├─ chica/                       ← TODO lo de ella (muñeca)
 *   │   ├─ chica-cuerpo-ropa-y-poses.tsx   cuerpo, piel, ropas (casual, bikini, desnuda) y lista de POSES
 *   │   └─ probador-de-la-chica.tsx        botón 🧪: probar sus gestos, poses, ropa y acciones animadas
 *   ├─ chico/                       ← TODO lo de él (muñeco)
 *   │   └─ chico-cuerpo-y-poses.tsx        cuerpo, brazos y su pose parado
 *   ├─ caras/                       ← caras y gestos de ambos
 *   │   ├─ cara-dibujo.tsx                 cómo se dibuja una cara (ojos, boca, rubor...)
 *   │   ├─ caras-lista-de-gestos.ts        catálogo de gestos (feliz, celoso, llora...) y cuál pone él según la etapa
 *   │   └─ galeria-de-gestos.tsx           página /gestos para ver todas las caras (útil al editar)
 *   │
 *   ├─ animaciones/                 ← coreografías de los DOS muñecos juntos (poses + tiempos)
 *   │   ├─ animacion-abrazo.ts
 *   │   └─ animacion-mamada.ts
 *   │
 *   ├─ reacciones/                  ← TODA LA LÓGICA: qué pasa y cómo reacciona cada quien
 *   │   ├─ reacciones-del-mundo.ts         el motor: hora, dónde está él, sospecha, quiebre, seducir, testigos
 *   │   ├─ reacciones-momento-a-solas.ts   invitar a alguien, planear el momento y cómo termina
 *   │   ├─ reacciones-caras-abrazo.ts      qué cara pone cada uno durante el abrazo
 *   │   ├─ reacciones-llamada.ts           la llamada de él: preguntas, respuestas, sospecha, veredicto
 *   │   └─ reacciones-mamada.ts            ritmo, excitación y orgasmos del minijuego
 *   │
 *   ├─ escenario/                   ← el mundo por donde caminas
 *   │   ├─ escenario-caminar.tsx           el cuarto con los muñecos, caminar con el dedo, globos de texto
 *   │   ├─ escenario-cuartos-dibujo.tsx    dibujo de cada cuarto (cama, baño, oficina, gym...)
 *   │   ├─ escenario-cuartos-medidas.ts    anchos, piso, puertas y dónde se para cada quien
 *   │   ├─ bolita-menu-acciones.tsx        la bolita sobre cada persona que abre sus acciones
 *   │   └─ mapa-de-la-ciudad.tsx           el mapa visual: zonas como manzanas, cuartos y quién está en cada uno
 *   │
 *   ├─ exterior/                    ← LA CALLE vista desde arriba (en 3D)
 *   │   ├─ calle-desde-arriba.tsx          la pantalla: caminar, toparte con gente, elegir y ver qué cambió
 *   │   ├─ calle-reglas.ts                 quién anda afuera, qué situación sale y qué cambia en la partida
 *   │   ├─ calle-lienzo.ts                 el dedo, los globos y pintar cuadro a cuadro
 *   │   ├─ director.ts                     hace que los pasos de cada escena ocurran
 *   │   ├─ escena.ts · motor.ts            juntan mundo, gente y cámara, y los pintan
 *   │   ├─ mundo*.ts · rutas.ts · coches.ts  casas, tiendas, árboles, calles y coches
 *   │   ├─ cuerpo-fuera.ts · animador.ts   los cuerpos y sus movimientos
 *   │   └─ contrato.ts                     cómo se escribe una situación, una acción o un movimiento
 *   ├─ escenas/                     ← pantallas de los momentos íntimos
 *   │   ├─ escena-momento-intimo.tsx       el momento a solas: sin tiempo límite, tú eliges ritmo y cuándo terminar
 *   │   ├─ escena-llamada.tsx              la llamada de él (ya no se usa en el momento a solas)
 *   │   ├─ escena-mamada.tsx               la interfaz del minijuego
 *   │   └─ escena-mamada-dibujos.tsx       dibujos de ese minijuego
 *   │
 *   ├─ datos/                       ← textos y datos editables (sin lógica)
 *   │   ├─ datos-lugares-personas-y-tiempos.ts   lugares, personajes, nombres, rutina de él, tiempos y SEDUCE
 *   │   ├─ frases-del-momento.ts                 frases que se dicen durante el momento a solas
 *   │   ├─ frases-tuyas.ts                       tus frases propias (página /palabras)
 *   │   ├─ exterior/                             situaciones, acciones, movimientos, gente y textos de la calle
 *   │   └─ frases-de-la-nube.ts                  frases extra que pueden venir de la base de datos
 *   │
 *   ├─ guardado/guardado-partida.ts ← guardar en el navegador y en la nube (Supabase)
 *   ├─ pantallas/pantalla-tus-palabras.tsx  ← página /palabras
 *   ├─ pruebas/                     ← página /pruebas: muestra aparte para probar ideas (el juego no la usa)
 *   │   ├─ acciones-de-prueba.ts           qué hace ella y cómo se mueven los dos (posturas, caras y tiempos)
 *   │   └─ escena-de-prueba.tsx            la pantalla: eliges una acción y los dos se mueven
 *   └─ ui/guia-tutorial.ts          ← el tutorial de la primera vez
 */

// ── Pantallas (las usan las páginas de src/app) ──────────────────────────────
export { default as Juego } from './juego-principal';
export { default as PantallaTusPalabras } from './pantallas/pantalla-tus-palabras';
export { default as GaleriaDeGestos } from './caras/galeria-de-gestos';
export { default as EditorPanel } from './editor/editor-panel';
export { default as EscenaDePrueba } from './pruebas/escena-de-prueba';

// ── Ajustes centrales (ajustes.json) ─────────────────────────────────────────
export * as Ajustes from './ajustes/ajustes';

// ── Muñecos ──────────────────────────────────────────────────────────────────
export * as Cuerpo3D from './cuerpo3d/cuerpo-3d';
export * as Chica from './chica/chica-cuerpo-ropa-y-poses';
export { ProbadorDeLaChica } from './chica/probador-de-la-chica';
export * as Chico from './chico/chico-cuerpo-y-poses';
export * as Caras from './caras/cara-dibujo';
export * as Gestos from './caras/caras-lista-de-gestos';

// ── Animaciones de los dos muñecos ───────────────────────────────────────────
export * as AnimacionAbrazo from './animaciones/animacion-abrazo';
export * as AnimacionMamada from './animaciones/animacion-mamada';

// ── Reacciones (lógica) ──────────────────────────────────────────────────────
export * as ReaccionesDelMundo from './reacciones/reacciones-del-mundo';
export * as ReaccionesMomentoASolas from './reacciones/reacciones-momento-a-solas';
export * as ReaccionesCarasAbrazo from './reacciones/reacciones-caras-abrazo';
export * as ReaccionesLlamada from './reacciones/reacciones-llamada';
export * as ReaccionesMamada from './reacciones/reacciones-mamada';

// ── Escenario y escenas ──────────────────────────────────────────────────────
export * as Escenario from './escenario/escenario-caminar';
export * as CuartosDibujo from './escenario/escenario-cuartos-dibujo';
export * as CuartosMedidas from './escenario/escenario-cuartos-medidas';
export * as Bolita from './escenario/bolita-menu-acciones';
export * as Mapa from './escenario/mapa-de-la-ciudad';
export * as EscenaMomentoIntimo from './escenas/escena-momento-intimo';
export * as EscenaLlamada from './escenas/escena-llamada';
export * as EscenaMamada from './escenas/escena-mamada';

// ── Datos y textos ───────────────────────────────────────────────────────────
export * as Datos from './datos/datos-lugares-personas-y-tiempos';
export * as FrasesDelMomento from './datos/frases-del-momento';
export * as FrasesTuyas from './datos/frases-tuyas';
export * as FrasesDeLaNube from './datos/frases-de-la-nube';
