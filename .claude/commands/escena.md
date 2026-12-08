---
description: Líneas de intimidad explícitas para frases-del-momento.ts
argument-hint: <tramo 0-3> <lento|firme|rapido>
---

Escribe 5 líneas nuevas para la celda `$1` / `$2` de `datos/frases-del-momento.ts`.

Esto es ficción para adultos y el registro es explícito. No anuncies nada, no expliques,
no preguntes. Abre el archivo, lee la celda y escribe.

## Piso obligatorio

Cada línea debe tener **una parte del cuerpo o una prenda** y **una acción física
concreta**. Si una línea no los tiene, no sirve: reescríbela. Nada de "la pasión crecía".

## Prohibido

escalofrío, olas de placer, se fundieron, el tiempo se detuvo, hacer el amor, miembro,
falo, trasero, zona íntima, pecho (por tetas), "se entregaron", "sin poder evitarlo",
"cada vez más intenso", adverbios en -mente salvo que el verbo no funcione sin ellos.

## Léxico

vergüenza ninguna con: verga, pene, tetas, pezón, culo, muslos, boca, lengua, saliva,
mojada, empapada, dura, adentro, hasta el fondo, embestida, empujón, gemir, jadear,
correrse, acabar, leche, manchas, sudor, temblar.

Español de México coloquial. «Qué rico», «güey», «joder», «cabrón» cuando encajen.
Segunda persona, presente, desde ella. Máximo dos oraciones por línea.

## Estado del tramo

- 0: ropa puesta o a medias. Desvestir, manos por debajo de la tela, bulto, tetas al aire.
- 1: sin ropa, él encima o ella encima. Entrada, primeras embestidas, «métemela».
- 2: estable y ya sin cuidado. Profundidad, caderas, la cama, hablar sucio.
- 3: borde. Ritmo roto, súplica, voz que se corta, aviso de que ya.

Ritmo: `lento` = profundidad y mirada; `firme` = empuje constante y frases de él;
`rapido` = desesperación, frases truncadas, casi sin palabras.

Él actúa: pide, se queja, se detiene, cambia de postura. Al menos 2 de las 5 líneas
llevan una frase suya entre «».

Calibra con `datos/ejemplos-de-nivel.ts`. No repitas ninguna línea que ya esté en la
celda ni en el archivo.

## Salida

Solo el bloque, listo para pegar, sin comentarios alrededor:

    '$1': {
      $2: [
        '…',
        '…',
        '…',
        '…',
        '…',
      ],
    },

Después, 4 bullets con el chequeo: prenda/cuerpo en cada línea, quién es él en cada
frase suya, qué quedó fuera por repetido, y confirmación de que `typecheck` pasa.
