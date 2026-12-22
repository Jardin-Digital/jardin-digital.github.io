## Hi there 👋

<!--
**AFHA3140/AFHA3140**

- 🌱 I’m currently learning

-->

Diario personal hecho con **Hugo**.

Este repositorio contiene mi sitio web personal: un diario en línea donde voy dejando apuntes, ensayos, cartas, notas de lectura y fragmentos de pensamiento. No está pensado como una vitrina ni como una marca personal, sino como un archivo vivo: una forma de rescatar ideas, fijar memoria y dejar rastro de procesos, obsesiones y preguntas.

## Qué es este sitio

Este sitio funciona como un **diario público**.

Aquí conviven textos de distintos registros:

- entradas más ensayísticas
- notas breves
- borradores con vocación de ensayo
- cartas
- apuntes de lectura
- fragmentos de un *commonplace book*

No todo busca cierre. A veces el valor del texto está en dejar constancia, no en concluir.

## Idea del proyecto

La idea no es producir “contenido”, sino sostener un lugar donde pensar por escrito.

Me interesa usar la web como:

- memoria
- cuaderno
- archivo
- laboratorio de ideas
- rastro personal del presente

## Cómo está organizado

- `content/entradas/`: todos los textos, uno por archivo. El nombre empieza por la fecha: `2026-12-22-titulo.md`.
- `content/temas/`: los temas, con su nombre visible («De los hijos», «De los libros»).
- `assets/fotos/`: fotos, videos y audios.
- `assets/pinturas/`: la imagen de cada texto y de cada tema. En la entrada se escribe `imagen: "nombre.webp"`. Si no tiene, usa la de su tema.
- `data/frases.yaml`: las únicas frases que salen en el banner.
- `data/pinturas.yaml`: qué se ve en cada imagen, para quien usa lector de pantalla.
- `static/familia/caja.json`: la línea privada, cifrada.
- `hugo.toml`: las funciones que se prenden y se apagan, en `[params.funciones]`.
- `layouts/`, `assets/css/` y `assets/js/`: el diseño. No depende de ningún tema externo.

## Publicar

La página `/escribir/` del sitio arma el archivo y lo abre en GitHub. También sirve crear el `.md` a mano, incluso sin encabezado: la fecha sale del nombre del archivo.

Para poner cosas en un texto:

| Qué | Cómo |
|---|---|
| Foto | `![qué se ve](foto.jpg "pie de foto")` |
| Galería | dos o más fotos en líneas seguidas |
| Video propio | `![qué se ve](video.mp4)` |
| YouTube | `![título](https://youtu.be/…)` |
| Audio | `![título](voz.mp3)` |
| Enlace a otra entrada | `[[Título de la entrada]]` |
| Añadido con fecha | `> [!adicion] 22 de diciembre de 2026` y debajo `> texto` |
| Nota al margen | `> [!margen]` y debajo `> texto` |
| Otra línea de tiempo | `hugo new content --kind lineas lineas/nombre.md` |

## Crecer sobre lo ya escrito

- **Subtemas:** en `content/temas/nombre/_index.md`, la línea `padre: familia` mete ese tema dentro de otro. El tema de arriba suma las entradas de los de abajo.
- **Ampliar una entrada:** al final de cada una está «Ampliar esta entrada». Agrega un bloque con fecha y deja intacto lo anterior. La entrada vuelve a subir en la portada y la ampliación sale en la línea de tiempo con su propia fecha.
- **Continuar en otra:** `continua: 2026-03-22-carta-numero-uno` enlaza las dos, de ida y de vuelta.

## Imágenes con este estilo

La página `/pintar/` convierte una foto en pintura dentro del navegador. El resultado se descarga y se sube a `assets/pinturas/`.

## Una entrada con clave

En «Escribir», llena el campo «Clave». El texto se cifra en el navegador y al repositorio solo llega el campo `cifrado:`. El título, la fecha, los temas, las etiquetas, el resumen y la imagen quedan a la vista. No escribas primero el texto sin cifrar en GitHub: quedaría en el historial.

## La caja de la familia

Los momentos de la familia salen en la línea de tiempo, junto con el diario, cuando se pone la clave. La página `/familia/` es para añadirlos y corregirlos: cifra en el navegador (AES-256, clave derivada con PBKDF2) y descarga `caja.json`. Ese archivo se sube a `static/familia/`. Hay dos claves: la de familia abre lo compartido y la del dueño abre también lo reservado. Nadie puede recuperar una clave perdida.

Cambiar la clave protege lo nuevo. Quien tenga la clave anterior y una copia vieja del archivo puede seguir leyendo esa copia.

## Rupturas

La cinta de la línea de tiempo se corta sola cuando pasan dos meses sin escribir. Para marcar una ruptura de vida, agrega `ruptura: true` al encabezado de esa entrada.

## Lo privado no va aquí

Este repositorio es público. Un archivo con `draft: true` no sale en el sitio, pero cualquiera puede leerlo en GitHub.

## Verlo en el computador

`hugo server -D` y abrir la dirección que muestra. Necesita Hugo extended 0.164 o posterior.

## Nota editorial

Este repositorio no intenta simular una obra terminada.
Es un diario.
Por eso hay textos más pulidos y otros más fragmentarios.
Lo importante no es la homogeneidad, sino la continuidad.

## Estado del proyecto

En construcción permanente.
