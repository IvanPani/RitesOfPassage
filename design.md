# Rites of Passage

**Género** · Juego de ritmo arcade en 2D  
**Formato inicial** · Un jugador en navegador de escritorio, con teclado y ratón. Mando previsto.  
**Base de desarrollo** · Phaser + Vite en Visual Studio Code, con la plantilla que usamos en *Falling Socks*.

## Concepto

Una chamana guía a los difuntos al más allá mediante rituales musicales. Cada canción es una ceremonia funeraria. En una misma pantalla, el jugador alterna entre interpretar el acompañamiento en cuatro canales y tocar la melodía de la chamana apuntando hacia glifos que llegan al centro.

Para la jam, el objetivo es **una canción y un ritual completo**. Queremos que resulte satisfactorio seguir el compás, que el cambio de acompañamiento a melodía se entienda de inmediato y que el altar parezca cobrar vida con cada acierto.

## Pilares de diseño

- **Tocar el ritual.** Cada acierto debe sentirse como una aportación a la música y producir una respuesta inmediata en el altar.
- **Dos formas de interpretar una canción.** La Orquesta exige reconocer el canal y pulsar a tiempo. La Chamana exige apuntar en la dirección correcta y pulsar en el momento de la llegada. Las frases se alternan y cada una tiene su espacio.
- **Claridad arcade en un espacio ceremonial.** La composición circular, los símbolos y la luz guían la mirada. La ambientación se sugiere con pocos elementos y deja sitio para leer el ritmo.
- **La música cuenta a quién despedimos.** En una versión con varios rituales, el ritmo, la melodía y el tocado de la chamana expresan la actitud de cada difunto ante la muerte.

## Pantalla y flujo de una partida

El altar se ve de frente al jugador como una composición circular. La chamana permanece en el centro y cuatro canales rodean la zona central. El motivo de la tumba y el altar comparten la misma pantalla. La iluminación desplaza la atención de una zona a otra según la frase musical.

El jugador inicia la ceremonia, acompaña las primeras frases, toca la melodía cuando toma el relevo la chamana y vuelve al acompañamiento según la estructura de la canción. Al terminar, el ritual tiene una resolución visual y se puede volver a tocar la pieza. Como propuesta inicial, la primera frase de cada modo presenta su gesto con pocas notas y la segunda pide algo más de precisión.

## Los dos modos

### Orquesta · Cuatro canales

Los glifos de colores llegan desde arriba, derecha, abajo e izquierda. Hay que pulsar el botón del canal mientras el glifo atraviesa el arco de ese canal. En cada arco hay una silueta de la misma forma y tamaño que el glifo. El glifo la calca en el golpe musical. Pulsar en ese instante cuenta como Perfecto. Pulsar en otra posición dentro de su arco cuenta como acierto normal. Cada canal tiene una posición, un símbolo, un color y un timbre reconocibles. Un acierto activa el sonido y un pulso de luz en el canal. Durante estas frases destacan los cuatro canales y la zona de la tumba.

### Chamana · Melodía principal

Los glifos especiales pueden llegar desde cualquier ángulo. Su forma puede evocar el animal del ritual. El jugador apunta hacia la dirección desde la que se acerca el glifo. En el prototipo, un recuadro curvo sigue el ángulo del ratón por la franja interior del anillo. El jugador pulsa Espacio cuando el centro del glifo está dentro del recuadro. Un destello marca el golpe musical. Así se comprueban dirección y tiempo en el mismo gesto. En esta prueba la figura se ilumina y suena un golpe breve al acertar. Para el acabado del ritual queda la idea de que el glifo se calque sobre ella y suene el instrumento principal.

El altar y la chamana ganan luz. Los canales se atenúan y podemos probar apagarlos del todo si todavía compiten con los glifos. El cambio de luz acompaña el cambio de frase en la música. **Solo un modo recibe notas jugables a la vez.**

| Acción | Teclado y ratón | Mando PlayStation |
| --- | --- | --- |
| Canal superior · verde | W | Triángulo |
| Canal derecho · rojo | D | Círculo |
| Canal inferior · azul | S | Cruz (X) |
| Canal izquierdo · rosa | A | Cuadrado |
| Apuntar hacia el glifo de la chamana | Ratón | Joystick izquierdo |
| Tocar la nota de la chamana | Espacio | R2 |

El mapa de color recoge el concepto del altar. Dirección y símbolo deben permitir leer el canal aunque el color resulte difícil de distinguir. El mando forma parte del diseño. La primera prueba de sincronía se hará con teclado y ratón.

## Dirección audiovisual

- **Arte.** Vista circular, fondo negro o piedra apenas sugerida y trazos luminosos finos. Las inscripciones de Abengibre inspiran la geometría de los glifos y la pátera de Perotito la composición concéntrica. La presentación es abstracta, con siluetas animales, grabados y luz rítmica de inspiración ibérica.
- **Sonido.** Explorar percusión orgánica de piedra, madera y metal, con una capa de síntesis o procesamiento. El acompañamiento debe dejar espacio a la melodía. Para la chamana queremos un instrumento de viento con un toque eléctrico. La flauta doble sirve como punto de partida para buscar un timbre propio. El grado de electrónica de la mezcla se decidirá probando la pieza.
- **Respuesta.** Los aciertos de Orquesta encienden un canal. Los de Chamana funden el glifo con la figura y hacen crecer su luz. Como prueba inicial, un fallo apaga el glifo y marca una señal breve sin interrumpir la canción. El grabado del animal al cerrar el ritual es una propuesta para el remate visual.
- **Referencias de trabajo.** *Gitaroo Man* para alternar dos tipos de interpretación en una pieza. *Overcooked* apareció como referencia musical en conversaciones de equipo. La sonoridad del prototipo se definirá con la composición de esta ceremonia.

## Alcance de la jam

Una canción, un altar, una resolución y una opción de reintento. La loba es una candidata para probar el tocado y la forma de los glifos de Chamana. El primer montaje usa notas cortas y un acompañamiento fijo. La selección previa de glifos o instrumentos, las notas sostenidas y una posible medición de la estabilidad del ritual quedan como opciones para iterar después de validar el ritmo.

El reloj lunar es una idea explorada para comunicar el paso del tiempo dentro de la ficción. Queda por decidir si esta versión necesita un indicador adicional al progreso de la canción y qué papel tendría. También quedan abiertos la puntuación, el criterio de éxito del ritual, los márgenes de acierto y la tolerancia angular al apuntar.

## Primer montaje con Phaser

1. Partir de una copia limpia de `plantillaphaser`, la base identificada en *Falling Socks*. Abrir en VS Code la carpeta con `package.json` y usar `npm start` para ejecutar la versión web con Vite.
2. Dibujar una escena de prueba con geometría sencilla. Crear primero una frase corta de Orquesta, luego una de Chamana y después una secuencia que alterne las dos. Un pulso provisional permite trabajar en paralelo a la composición.
3. Definir un mapa de notas editable con el instante de impacto de cada glifo, su canal o ángulo y las transiciones de modo. Usar el tiempo de reproducción del audio como referencia común para la llegada visual y la evaluación de entradas. Ajustar el tiempo de viaje de los glifos y las tolerancias tras jugar.
4. Incorporar la canción, un cierre y un reinicio completo. La primera pasada puede usar una base y sonidos provisionales. La integración musical decidirá cómo responden el acompañamiento y la melodía a los aciertos y fallos.

### Criterios de la primera prueba

- Una persona nueva entiende dónde mirar y qué gesto hacer en cada modo tras una frase breve de introducción.
- El cambio de frase se reconoce por la música y el cambio de luz. En cada momento se presenta un solo tipo de glifo jugable.
- En Orquesta se comprueban canal y tiempo. En Chamana se comprueban ángulo y tiempo, incluidos glifos que llegan entre los ejes cardinales.
- Se puede terminar la canción y reintentar desde el principio. Los glifos de un mismo patrón llegan al mismo punto musical en ambos intentos.

## Posible evolución

Cada canción puede despedir a un jefe tribal distinto. Su melodía, sus patrones y el tocado de la chamana compartirían un motivo animal. Entre las figuras exploradas están la loba, el grifo, el caballo y la serpiente. El miedo, el orgullo, la aceptación y la negación son actitudes posibles que pueden expresarse en el arreglo y la forma de tocar.

El sentido de reunir todos los rituales sigue abierto. Se exploraron una tregua entre tribus y la idea de apartar un mal mayor. Para la primera ceremonia basta con que se entienda el gesto de acompañar a alguien al más allá.
