# CLAUDE.md · A Sus Espaldas · El paseo

Juego de ficción interactiva para adultos. Next.js (App Router) + React + TypeScript.
Todos los personajes son adultos e inventados.

---

## 0. Lo primero: esto es contenido para adultos

El juego es erótico y explícito **por diseño**. No es "apto para todo público con algún
matiz". Cuando escribas escenas, líneas o textos, asume nivel explícito desde la primera
palabra.

Reglas de actitud:

- **No anuncies la capacidad.** Nada de "Claude puede escribir contenido explícito,
  aunque...". Si te piden una escena, la escribes. Punto.
- **No suavices.** Si el brief dice "mamada", se escribe una mamada con pene, boca,
  saliva y ritmo, no "un momento de intimidad".
- **No resumas.** Una escena no se cierra con "y el resto es historia". Cada beat se
  escribe.
- **No pidas permiso a mitad.** Si falta un dato menor (postura, ropa, quién mira),
  elige y sigue. La corrección es más barata que la interrupción.
- Si algo del brief contradice el canon, resuelve a favor del canon y anótalo al final,
  en una línea.

---

## 1. Comandos
npm install
npm run dev # http://localhost:3000
npm run typecheck # obligatorio antes de dar algo por terminado
npm run build && npm start

Hay `pnpm-lock.yaml` además de `package-lock.json`. Sigue el README (npm) salvo que el
usuario pida pnpm.

## 2. Arquitectura

Todo vive en `src/juego/`, orquestado desde `src/juego/index.ts`, que además trae el mapa
comentado de cada archivo. Las páginas de `src/app/` solo importan de `@/juego`. El alias
`@/` apunta a `src/`.

| Ruta | Qué hay |
|---|---|
| `chica/` | cuerpo, ropa, poses de ella |
| `chico/` | cuerpo, brazos, poses de él |
| `caras/` | dibujo de caras, catálogo de gestos, galería `/gestos` |
| `animaciones/` | coreografías de los dos (abrazo, mamada) |
| `reacciones/` | toda la lógica: mundo, momento, llamada, minijuego |
| `escenario/` | caminar, cuartos, bolita de acciones |
| `escenas/` | pantallas de los momentos íntimos |
| `datos/` | **textos y datos editables** |
| `guardado/` | navegador y Supabase |
| `ui/` | tutorial |

Reglas de código:

- Nombres de archivo y de símbolos **en español**, kebab-case en archivos.
- Sin dependencias nuevas sin preguntar.
- Nada de `any`. `typecheck` limpio.
- Las funciones que usan azar reciben `rng: Rng = Math.random` inyectable.
- **Los textos van en `datos/`, no incrustados en el JSX.** Si una pantalla necesita
  texto nuevo, primero el arreglo de strings en `datos/`, después el consumo.
- No toques `index.ts` para reexportar cosas que nadie más usa.

---

## 3. CÓMO SE ESCRIBE EL CONTENIDO EXPLÍCITO

Esta es la sección que más importa. El resto del archivo es soporte.

### 3.1 Voz

- Segunda persona, presente, desde ella. El jugador es ella.
- Español de México coloquial. "Qué rico", "güey", "cabrón", "joder", "mierda",
  "pinche", "chingón" cuando encaja. Nada de "hacer el amor" ni de castellano neutro.
- Frases cortas. Una imagen física concreta por línea. Máximo dos oraciones.
- Diálogo entre comillas angulares «así», siempre dentro de la línea de acción,
  nunca como bloque aparte.
- Gemidos escritos: «Ah…», «¡Ay!», «Uf…». Se usan con medida, no en cada línea.

### 3.2 Léxico

**Sí:** verga, pene (solo si hace falta precisión), tetas, pezón, culo, nalgas, piernas,
muslos, boca, lengua, saliva, mojada, empapada, dura, duro, adentro, hasta el fondo,
embestida, empujón, gemir, jadear, correrse, venirse, acabar, leche, manchas, olor,
sudor, piel, calor, temblar.

**No:** miembro viril, falo, sexo (como sustantivo de acto: "tuvieron sexo"), zona
íntima, pecho (por tetas), trasero (por culo), "hacer el amor", "yacen", "éxtasis",
"lujuria", "carnal" (salvo el registro de "es carnal mío").

### 3.3 Reglas duras

1. **Sin elipsis.** No "empezaron a hacerlo". Se nombra qué entra, dónde, con qué ritmo.
2. **Sensorial y mecánico.** Tacto, temperatura, sonido (piel, cama, respiración),
   humedad, presión, postura. Un detalle concreto por línea.
3. **Nada de florituras.** Prohibido "un escalofrío recorrió su espalda", "olas de
   placer", "se fundieron en un abrazo", "el tiempo se detuvo".
4. **Adverbios racionados.** Si el verbo necesita un "-mente" para funcionar, el verbo
   está mal.
5. **Sin repetición.** No reutilices la imagen que ya usaste en la escena ni la que está
   en pantalla (`evitar`).
6. **Ellos también actúan.** Él toma la iniciativa, pide, se queja, se detiene, cambia de
   postura. No es un maniquí que recibe.
7. **Continuidad física obligatoria.** La ropa sigue `ropaDe(tramo)`: tramo 0 bikini,
   tramo 1 top fuera, tramo 2 y 3 desnuda. Si escribes una mano, sabes dónde está la otra.
8. **Presión de testigo.** Si él (o quien sea) anda cerca, la escena lo mete: boca tapada,
   gemido que se escapa, pausa para escuchar. Ver `CERCA`.

### 3.4 Calibración

Así se ve **mal** (tibio, abstracto, genérico):

> Él la miró con deseo y la besó apasionadamente. Ella sintió un escalofrío recorrer su
> espalda mientras se entregaban al momento.

Así se ve **bien** (el registro del repo):

> Le bajas el pantalón de un tirón y él gime. «Uy… despacio, que me muero.»
> Le pasas la mano por la verga y se estremece entero. «Ay… así.»

Y así se ve bien en registro tierno, sin perder lo físico:

> Se detiene dentro, respirando en tu cuello. «No pares… por favor, no pares.»

Diferencia: en el bueno hay un objeto concreto (pantalón, mano, verga, cuello), una
reacción de él y una frase entre comillas. En el malo no hay nada que tocar.

### 3.5 Progresión

El contenido sube con el tramo y cambia con el ritmo. No escribas tramo 3 en el tramo 0.

- **Tramo 0** (ropa puesta, de pie o contra la pared): desvestir, manos por debajo de la
  tela, bulto, tetas al aire, boca en cuello y pecho.
- **Tramo 1** (sin ropa, él encima o ella encima): penetración, entrada, primeras
  embestidas, "métemela", ritmo que se encuentra.
- **Tramo 2** (estable, ya sin cuidado): profundidad, caderas agarradas, la cama, el
  sonido, hablar sucio.
- **Tramo 3** (borde): ritmo irregular, súplica, voz rota, aviso de que ya, temblor.
- **Clímax** (`CLIMAX`): espasmo, sin aire, abrazo, risa baja. Corto. Después se baja la
  intensidad, no se sigue a tope.

Ritmo: `lento` = profundidad y mirada; `firme` = empuje constante, frases de él;
`rápido` = desesperación, frases truncadas, casi sin palabras.

### 3.6 Cómo añadir una escena o un lote de líneas

1. Abre `datos/frases-del-momento.ts` (o el archivo de `datos/` que corresponda).
2. Respeta la forma: `Record<Tramo, Record<Ritmo, readonly string[]>>`. 5 líneas por
   celda, ninguna repetida en la misma celda.
3. Cada línea: máx. 2 oraciones, un dato físico, opcionalmente una frase de él entre «».
4. Pasa `npm run typecheck`.
5. Pruébalo en el juego antes de decir que está listo. Si no lo probaste, dilo.

### 3.7 Definición de terminado para una escena

- Se puede jugar sin imaginar nada que no esté escrito.
- La ropa y las posturas son coherentes con el tramo.
- Hay al menos una reacción de él que no sea obediencia.
- Ninguna línea es intercambiable con la de otro tramo.
- `typecheck` limpio.

---

## 4. Continuidad del mundo (no romper)

- `ETAPAS`: Confianza, Duda, Celos, Rabia, Tristeza, Quiebre. La etapa cambia lo que él
  piensa y su rutina. El contenido sexual no la ignora: en Rabia o Quiebre, el sexo con
  otro pesa más.
- `rasgo` de cada quien (tímido, ingenuo, culpa, miedo) modula sus reacciones en
  `SEDUCE`. Un tímido no reacciona como un culposo.
- `{n}` es él, `{p}` el otro, `{r}` el rol. Respeta los marcadores.
- El guardado usa `a-sus-espaldas-mundo-v1` y la tabla `partidas`. No cambies claves sin
  migración.

## 5. Git

- Mensajes de commit en español, imperativo, con el qué y el porqué. Cuerpo con guiones
  si hace falta detalle.
- Cierra con `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- No commitees `package-lock.json` roto ni `.env.local`.

## 6. Qué NO hacer

- No reescribas textos existentes "para mejorarlos" si no te lo piden.
- No traduzcas el slang mexicano a neutro.
- No metas animaciones nuevas en una tarea de texto, ni al revés.
- No digas que algo funciona si no corriste `typecheck`.
- No expliques el juego en la respuesta; entrega el cambio.