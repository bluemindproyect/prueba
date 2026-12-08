# A Sus Espaldas · El paseo

Juego de ficción interactiva para adultos, hecho con Next.js (App Router), React y TypeScript. Todos los personajes son adultos e inventados.

A pantalla completa y en 2D: caminas con el dedo por tu casa, su trabajo, el gym y el hotel. Una bolita sobre cada persona abre sus acciones; en la intimidad él te llama y el teléfono manda el ritmo.

## Correrlo

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # revisa los tipos
npm run build && npm start
```

## Rutas

- `/` — el juego.
- `/palabras` — tus frases propias, que el juego mezcla con las suyas.
- `/gestos` — galería con todas las caras/gestos (útil al editar los muñecos).

Las direcciones viejas (`/a-sus-espaldas/...`, `/tres-anos`) redirigen aquí.

## Estructura

Todo el juego vive en `src/juego/` y se llama desde **`src/juego/index.ts`**, que además trae el mapa comentado de cada archivo.

```
src/
  app/                      páginas (solo importan de '@/juego')
  juego/
    index.ts                el índice: llama a todo
    juego-principal.tsx     la pantalla del juego: une todo
    chica/                  todo lo de ella: cuerpo, ropas, poses
    chico/                  todo lo de él: cuerpo, brazos, poses
    caras/                  dibujo de caras, catálogo de gestos, galería
    animaciones/            coreografías de los dos juntos (abrazo, mamada)
    reacciones/             TODA la lógica: motor del mundo, momento a solas, llamada, minijuego
    escenario/              caminar, cuartos, bolita de acciones
    escenas/                pantallas de los momentos íntimos
    datos/                  textos y datos editables (lugares, personas, frases)
    guardado/               guardar en navegador y Supabase
    pantallas/              página de «Tus palabras»
    ui/                     tutorial de la primera vez
  lib/                      utilidades (cn, localStorage, Supabase)
```

El alias `@/` apunta a `src/`.

### Dónde tocar qué

- **Cómo se ve ella / sus poses / su ropa** → `juego/chica/chica-cuerpo-ropa-y-poses.tsx` (`POSES`, `ROPA_*`, `PIEL`).
- **Cómo se ve él** → `juego/chico/chico-cuerpo-y-poses.tsx` (`CHICO_PARADO`, colores en `LOOK_EL` de `datos/`).
- **Caras y gestos** → `juego/caras/caras-lista-de-gestos.ts` (catálogo) y `cara-dibujo.tsx` (dibujo). Revísalos en `/gestos`.
- **Movimientos de los dos juntos** → `juego/animaciones/` (poses intermedias y tiempos `T_*`).
- **Cómo reacciona cada quien** → `juego/reacciones/`:
  - `reacciones-del-mundo.ts`: sospecha, quiebre, etapas, seducir, testigos, limpiar rastros.
  - `reacciones-momento-a-solas.ts`: invitar, planear y cerrar el momento.
  - `reacciones-cuando-te-cacha.ts`: Daniel te cacha, la confesión con el otro escondido, la esperanza y tus reglas.
  - `reacciones-caras-abrazo.ts`: qué cara pone cada uno al abrazarse.
  - `reacciones-llamada.ts`: preguntas de él, sospecha, veredicto.
  - `reacciones-mamada.ts`: ritmo, excitación y orgasmos del minijuego.
- **Textos, lugares y personajes** → `juego/datos/`.

## Guardado y base de datos

La partida se guarda en el navegador (`a-sus-espaldas-mundo-v1`) y, si entras con tu correo, en la tabla `partidas` de Supabase. Copia `.env.example` a `.env.local` y pon la llave pública. Los tipos están en `src/lib/supabase/database.types.ts`.

Para que el enlace del correo funcione, en Supabase → Authentication → URL Configuration pon la URL del sitio y agrégala a las URLs de redirección permitidas.

## Cómo se juega

- **Caminar**: tocas o mantienes el dedo y ella camina hacia allá (en computadora, flechas o A y D). En las orillas están las puertas: al cuarto de al lado o a la calle, que abre el mapa.
- **La bolita**: al llegar junto a alguien sale una bolita sobre su cabeza. Mantenla apretada, arrastra hasta la opción y suelta. Las acciones generales (mapa, esperar, limpiar rastros, cerrar la puerta) están abajo a la derecha.
- **Ser tierna con él**: ella lo abraza; su cara refleja lo que siente (sospecha, quiebre).
- **Invitar**: si dice que sí, te sigue. En un lugar con 🔒 donde él no esté aparece «Cerrar la puerta».
- **El momento**: él llama y el teléfono sale incrustado. El ritmo que eliges decide qué tan rápido sube la excitación. Si él llega, eliges parar o seguir.
- **Guía**: la primera vez se explica cada parte; el botón «?» la repite.
