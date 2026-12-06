<p align="center">
  <img src="public/pwa-192.png" width="96" alt="Logo de Escaque">
</p>

# Escaque Web

Escaque es una plataforma para entrenar ajedrez resolviendo puzzles. Este repositorio contiene su web, una aplicación hecha con React y TypeScript que se instala como PWA, funciona sin conexión y habla con el servidor de Escaque por una API REST.

## Índice

1. [Información general](#información-general)
2. [Tecnologías](#tecnologías)
3. [Instalación](#instalación)
4. [Usabilidad](#usabilidad)
5. [Accesibilidad](#accesibilidad)
6. [Aspecto](#aspecto)
7. [Prototipado](#prototipado)
8. [Ejecutando las pruebas](#ejecutando-las-pruebas)
9. [Colaboración](#colaboración)
10. [Preguntas frecuentes](#preguntas-frecuentes)

## Información general

Escaque forma parte del proyecto interdisciplinar de 2º de DAM de Raúl Arroyo Santana, en el IES El Rincón. Esta web es la parte del módulo de Desarrollo de Interfaces (DAD).

- Diseño en [Figma](https://www.figma.com/design/qRjVNYGPw3Gw5tpN3PWTxf) y [prototipo navegable](https://www.figma.com/proto/qRjVNYGPw3Gw5tpN3PWTxf)
- Gestor de tareas en el [tablero Escaque Web](https://github.com/users/partybearcode/projects/2)
- Servidor y base de datos en [escaque-backend](https://github.com/partybearcode/escaque-backend)
- App Android en [escaque-android](https://github.com/partybearcode/escaque-android)

### Estado del proyecto

Terminado para la entrega final de diciembre de 2026, en la versión `v4.0`. Cada entrega del módulo de Desarrollo de Interfaces tiene su etiqueta en `main`.

| Etiqueta | Entrega | Contenido |
|---|---|---|
| v1.0 | Inicio y navegación | Estructura, rutas, componentes, modo oscuro y responsive |
| v2.0 | Login y registro | Conexión con el servidor, token de sesión y formularios de acceso |
| v3.0 | Listado y filtro, PWA | Búsqueda con filtros, juego contra la máquina, PWA y Lighthouse |
| v4.0 | Entrega final | Ordenar puzzles, administración de puzzles y logros, README y ayuda con HelpNDoc |

### Captura

![Pantalla de inicio de Escaque con la racha, el rating, el puzzle del día y las colecciones recomendadas](docs/img/inicio.png)

### Qué se puede hacer

| Parte | Qué hace |
|---|---|
| Explorar | Buscar colecciones de puzzles por texto, tema, dificultad y número de puzzles, ordenarlas y pasar de página |
| Puzzles | Resolver cada puzzle moviendo las piezas, con pistas, deshacer, ver la solución y atajos de teclado |
| Jugar | Partidas contra Stockfish o contra bots Maia que juegan como personas de cada nivel, con revisión de jugadas al terminar |
| Mis colecciones | Crear colecciones propias, añadir, quitar y ordenar puzzles, e importar partidas PGN en el navegador |
| Perfil | Rating, racha, experiencia, logros y datos de la cuenta |
| Ajustes | Modo oscuro, texto grande, lector de tablero, sonido, vibración, tema del tablero, piezas y velocidad |
| Administración | Importar PGN al servidor como colecciones oficiales, editar y borrar puzzles y gestionar los logros |
| Tablero físico | Jugar con un tablero Chessnut conectado por Bluetooth |
| Sin conexión | Se instala en el escritorio o el móvil y abre aunque no haya red |
| Ayuda | Preguntas frecuentes y un manual de usuario hecho con HelpNDoc |

### Rutas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/` | Bienvenida | Todos |
| `/inicio` | Inicio con el puzzle del día y lo último jugado | Todos |
| `/explorar` | Búsqueda y filtro de colecciones | Todos |
| `/coleccion/:id` | Detalle de una colección | Todos |
| `/puzzle/:coleccionId/:numero` | Resolver un puzzle | Todos |
| `/jugar` | Partida contra la máquina | Todos |
| `/ayuda` | Ayuda, preguntas frecuentes y contacto | Todos |
| `/manual/index.html` | Manual de usuario de HelpNDoc | Todos |
| `/ajustes` | Preferencias de la persona | Todos |
| `/login` y `/registro` | Acceso y cuenta nueva | Sin sesión |
| `/perfil` | Perfil, estadísticas y logros | Con sesión |
| `/mis-colecciones` | Colecciones propias, nueva e importar PGN | Con sesión |
| `/coleccion/:id/editar` | Editar una colección propia | Con sesión |
| `/admin` | Importar PGN al servidor | Administrador |
| `/admin/logros` | Gestionar los logros | Administrador |
| Cualquier otra | Página no encontrada | Todos |

### Estructura del proyecto

```text
escaque-web
├── ayuda             proyecto de HelpNDoc del manual de usuario
├── docs/img          capturas de este README
├── public            iconos, manifest, piezas, retratos de los bots, página sin conexión y manual en manual/
├── pwa               service worker
├── src
│   ├── components    componentes reutilizables (ui, layout, tablero, juego, colecciones, búsqueda, PGN)
│   ├── context       sesión, ajustes y avisos
│   ├── data          dificultades, rivales, aperturas y frases de los bots
│   ├── hooks         lógica reutilizable (formularios, datos, paginación, partida, puzzle, conexión)
│   ├── pages         una carpeta por pantalla
│   ├── routes        rutas, rutas privadas y de administrador y carga diferida
│   ├── services      llamadas a la API, sesión guardada, colecciones locales y motores
│   ├── styles        tokens de color y estilos globales
│   ├── test          configuración de las pruebas
│   └── utils         ajedrez, PGN, validaciones, progreso, sonidos y tiempo
├── index.html
└── vite.config.ts    build, HTTPS, precarga del service worker y trozos del bundle
```

## Tecnologías

Escaque tiene tres partes que hablan entre sí por HTTP con JSON. Este repositorio es la web.

Tecnologías de la web.

* [TypeScript](https://www.typescriptlang.org), versión 6.0.3
* [React](https://react.dev), versión 18.3.1
* [React Router](https://reactrouter.com), versión 7.18.5
* [Vite](https://vite.dev), versión 8.3.5
* [CSS Modules](https://github.com/css-modules/css-modules), con variables CSS para el modo claro y oscuro
* [chess.js](https://github.com/jhlywa/chess.js), versión 1.4.0, reglas y jugadas legales
* [react-chessboard](https://github.com/Clariity/react-chessboard), versión 4.7.3, el tablero
* [Stockfish](https://github.com/nmrugg/stockfish.js), versión 19.0.1 en WebAssembly, el motor que piensa en el navegador
* [maia3-js](https://www.npmjs.com/package/maia3-js), versión 0.2.0 con [onnxruntime-web](https://onnxruntime.ai) 1.31.1, los bots que juegan como personas
* [Fontsource](https://fontsource.org), con Bricolage Grotesque, Figtree y JetBrains Mono servidas desde el propio proyecto
* [Vitest](https://vitest.dev), versión 5.0.5 con [Testing Library](https://testing-library.com) 16.3.3 y jsdom 29.1.1
* [ESLint](https://eslint.org), versión 10.13.0 con las reglas de React Hooks
* [HelpNDoc](https://www.helpndoc.com), versión 10.9, el manual de ayuda
* Service worker y manifest propios para la PWA

Tecnologías del servidor, en [escaque-backend](https://github.com/partybearcode/escaque-backend).

* [Java](https://openjdk.org), versión 21
* [Spring Boot](https://spring.io/projects/spring-boot), versión 3.5, con Spring Security y JWT
* [Hibernate](https://hibernate.org), versión 6.6 con Spring Data JPA y Flyway
* [MariaDB](https://mariadb.org), versión 10.11 o posterior

La app Android, en [escaque-android](https://github.com/partybearcode/escaque-android), usa Kotlin con vistas XML, algo de Jetpack Compose y arquitectura MVVM.

## Instalación

Para reproducir el proyecto hacen falta el servidor con su base de datos y esta web. El servidor se instala primero porque la web lo necesita para iniciar sesión, explorar y guardar el progreso.

### Requisitos

| Programa | Versión | Para qué |
|---|---|---|
| Node.js | 22.12 o posterior | Instalar dependencias, arrancar y compilar la web |
| npm | El que trae Node | Gestor de paquetes |
| Git | Cualquiera reciente | Clonar el repositorio |
| Navegador | Chrome, Edge o Firefox actuales | Usar la web. El tablero Chessnut necesita Chrome o Edge |
| Servidor de Escaque | Rama main de escaque-backend | La API en el puerto 8080 con su base de datos MariaDB |
| mkcert | Opcional | Certificado de confianza para instalar la PWA desde otro equipo de la red |

Cómo instalar Java, MariaDB y el servidor está explicado paso a paso en el [manual de instalación](https://github.com/partybearcode/escaque-backend/blob/main/docs/Manual_de_instalacion.pdf) y en la [puesta en marcha del backend](https://github.com/partybearcode/escaque-backend#puesta-en-marcha-rápida).

### Puesta en marcha

1. Arranca el servidor siguiendo el README de [escaque-backend](https://github.com/partybearcode/escaque-backend). Tiene que responder en `http://localhost:8080/api`.

2. Clona este repositorio e instala las dependencias.

```bash
git clone https://github.com/partybearcode/escaque-web.git
cd escaque-web
npm ci
```

3. Arranca la web en modo desarrollo.

```bash
npm run dev
```

4. Abre `http://localhost:5173`. Puedes crear una cuenta nueva desde Registro o entrar con el administrador que crea el servidor la primera vez que arranca (los datos están en el README del backend).

Por defecto la web llama al servidor en el mismo equipo que la sirve, en el puerto 8080. Si el servidor está en otra dirección, copia `.env.example` como `.env` y pon la dirección completa de la API en `VITE_API_URL`, por ejemplo `http://192.168.1.50:8080/api`.

### Versión de producción y PWA

La versión que se instala como aplicación se prueba con la build.

```bash
npm run build
npm run preview
```

La vista previa queda en `http://localhost:4173`. En `localhost` el navegador ya permite el service worker, así que desde ahí se puede instalar la app y probarla sin conexión.

Para instalarla en otro ordenador o en el móvil hace falta HTTPS. Con `npm run https` la web se sirve en el puerto 4443, redirige a HTTPS y pasa las peticiones de `/api` al servidor. Para que el otro equipo confíe en el certificado se usa mkcert.

```bash
mkcert -install
mkdir certificados
mkcert -key-file certificados/clave.pem -cert-file certificados/certificado.pem localhost 127.0.0.1 IP_DE_TU_EQUIPO
npm run https
```

Después hay que copiar `rootCA.pem` (la ruta la da `mkcert -CAROOT`) al otro equipo, marcarlo como de confianza y abrir `https://IP_DE_TU_EQUIPO:4443`. La carpeta `certificados` no se sube al repositorio. El archivo `rootCA-key.pem` no se copia nunca a otro equipo.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en caliente en el puerto 5173 |
| `npm run build` | Comprueba los tipos y genera la build en `dist` con el service worker |
| `npm run preview` | Compila y sirve la build en el puerto 4173 |
| `npm run https` | Compila y sirve la build con HTTPS en el puerto 4443 para la red local |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Lanza las pruebas con Vitest |

### Conexión con el servidor

Todas las peticiones pasan por `src/services/api.ts`, que añade el token, espera como mucho 10 segundos y convierte cada error del servidor en un mensaje claro para la persona. El token se guarda en `sessionStorage`, o en `localStorage` si se marca Recordarme.

| Servicio | Endpoints que usa |
|---|---|
| `authService` | `/api/auth/registro`, `/api/auth/login`, `/api/auth/disponibilidad` |
| `usuarioService` | `/api/usuarios/me` y sus estadísticas, logros y contraseña |
| `coleccionService` | `/api/colecciones` y `/api/colecciones/{id}/puzzles` |
| `puzzleService` | `/api/puzzles` y `/api/puzzles/{id}` |
| `intentoService` | `/api/intentos` |
| `adminService` | `/api/colecciones/importar` y `/api/colecciones/importadas` |
| `logroService` | `/api/logros` |

La lista completa de endpoints, con sus validaciones y respuestas, está en el README del backend.

### Base de datos

La web no accede a la base de datos, todo pasa por la API. El análisis y el diseño de los datos están documentados en el repositorio del servidor.

- [Modelo de datos](https://github.com/partybearcode/escaque-backend#3-modelo-de-datos) con el modelo entidad relación, el UML y el modelo relacional con su SQL
- [Diagramas en draw.io y PDF](https://github.com/partybearcode/escaque-backend/tree/main/docs/modelo)
- [ORM y CRUD de cada entidad](https://github.com/partybearcode/escaque-backend#4-orm)
- [Endpoints sobre las relaciones N:M](https://github.com/partybearcode/escaque-backend#7-pgv-endpoints-sobre-relaciones-nm)
- [Manual de usuario](https://github.com/partybearcode/escaque-backend/blob/main/docs/Manual_de_usuario.pdf) de la aplicación con el servidor

## Usabilidad

La web sigue el estudio de usabilidad y accesibilidad que acompaña al [prototipo de Figma](https://www.figma.com/design/qRjVNYGPw3Gw5tpN3PWTxf). Estos son los criterios y dónde se ven en la aplicación hasta el momento.

| Criterio | Cómo se cumple en la web |
|---|---|
| Estructura | Todas las pantallas comparten la misma plantilla con `Layout`. En escritorio el menú va en la barra superior y en el móvil en una barra inferior con cinco destinos. Cada pantalla tiene un título que dice dónde está la persona y un botón para volver |
| Navegación | Los filtros de Explorar se guardan en la dirección, así que se mantienen al volver atrás y se pueden compartir. Las rutas privadas llevan al login y después devuelven a la pantalla que se pedía. Una ruta que no existe muestra la página 404 con un botón para volver al inicio |
| Color | Cada color significa siempre lo mismo. Verde para la acción principal y lo correcto, rojo para errores y borrar, naranja para avisos, azul para información y dorado para recompensas |
| Fuentes | Bricolage Grotesque en los títulos, Figtree en el texto y JetBrains Mono en los números que cambian, como el reloj o la lista de jugadas, para que no bailen |
| Iconos | Todos del mismo estilo y casi siempre con texto. Los que van solos tienen nombre para el lector de pantalla |
| Feedback | Antes de borrar algo se abre un diálogo que explica qué se pierde (colección, cuenta, progreso o abandonar una partida). Cada acción termina con un aviso, como colección guardada o cuenta creada. En el puzzle una jugada incorrecta se marca en rojo y se deshace sola |
| Formularios | Etiqueta fija encima de cada campo, ejemplo del formato, contador cuando hay límite y un mensaje concreto debajo si algo falla. El nombre de usuario se escribe con máscara, la contraseña tiene medidor de seguridad y el registro comprueba al salir del campo si el correo o el usuario ya existen |
| Datos | Las tarjetas tienen siempre la misma estructura, con la imagen del tablero, el nombre, los datos y la dificultad. Los mensajes dicen primero lo importante y después el detalle, con lenguaje cercano |
| Seguridad | Perfil, colecciones propias y administración necesitan sesión o rol de administrador. Si la sesión caduca, la web lo avisa y pide volver a iniciar sesión |
| Multimedia | La imagen de cada colección y de cada puzzle se dibuja a partir de su posición, y cada bot tiene su retrato. Las piezas suenan al mover y el móvil vibra al fallar, y las dos cosas se pueden quitar en Ajustes |

![Registro con la etiqueta de cada campo, el formato esperado y el nivel de juego](docs/img/registro.png)

### Mensajes de la búsqueda y el filtro

| Situación | Qué ve la persona |
|---|---|
| Estado de la búsqueda | El texto Buscando colecciones y tarjetas de carga mientras llega la respuesta |
| Resultados | El número de colecciones encontradas, los filtros activos con su aspa y un aviso al aplicar o quitar un filtro |
| Sin resultados | No hay colecciones con estos filtros, con una sugerencia y el botón Quitar filtros |
| Errores | Mensajes distintos si falla el servidor, no hay conexión o hace falta iniciar sesión, con el botón Reintentar |
| Validación | La búsqueda admite de 2 a 60 caracteres y el número de puzzles de 0 a 10000 con el máximo mayor que el mínimo. Si algo no vale, el campo lo explica y no se pide nada al servidor |
| Excepciones | `api.ts` corta las peticiones a los 10 segundos y convierte cada error en un mensaje claro. Un `ErrorBoundary` en cada ruta evita que un fallo deje la pantalla en blanco |

![Explorar con dos filtros activos, el número de resultados y el aviso Filtro aplicado](docs/img/explorar.png)

### Resolver un puzzle

El panel del puzzle dice quién juega y qué hay que buscar, y lleva la cuenta del tiempo, las pistas y los fallos. La pista va en dos pasos, primero la pieza y después la jugada, y debajo del tablero se recuerdan los atajos de teclado.

![Puzzle con la primera pista activada y el panel con el tiempo, las pistas y los fallos](docs/img/puzzle.png)

### ¿Es usable?

| Atributo | Cómo lo cumple Escaque |
|---|---|
| Facilidad de aprendizaje | Misma plantilla en todas las pantallas, iconos con texto y una ayuda con manual |
| Eficiencia | Todo está a uno o dos clics desde el menú, con buscador, filtros y atajos de teclado |
| Recuerdo en el tiempo | Los componentes de `src/components/ui` son siempre los mismos y están en el mismo sitio |
| Pocos errores | Validación en cada campo, ejemplos del formato esperado y confirmación antes de borrar |
| Satisfacción | Rating, racha, experiencia y logros al resolver puzzles, y mensajes cercanos |

### Ayuda

La ayuda tiene dos partes. La página `/ayuda` reúne las preguntas frecuentes y el contacto, y su botón Abrir el manual de usuario abre el manual de usuario hecho con HelpNDoc.

- El manual generado está en `public/manual` y se abre en `/manual/index.html`.
- Tiene 11 temas con 17 capturas de la web, índice, buscador y palabras clave, con los colores y las fuentes de la web.
- El proyecto fuente es `ayuda/Escaque_ayuda.hnd`. Para cambiar el manual se abre en HelpNDoc, se edita y se genera la documentación HTML con la salida en `public/manual`.

![Manual de usuario hecho con HelpNDoc, con el índice a la izquierda y el tema Resolver un puzzle](docs/img/manual-ayuda.png)

## Accesibilidad

El contraste de cada color de texto con su fondo está medido con la fórmula de WCAG 2.1 a partir de `src/styles/tokens.css`.

| Texto | Modo claro | Modo oscuro |
|---|---|---|
| Texto principal sobre el fondo | 14,4:1 | 13,7:1 |
| Texto secundario sobre el fondo | 6,4:1 | 8,1:1 |
| Blanco sobre el botón verde | 5,3:1 | 4,6:1 |
| Enlaces | 5,9:1 | 7,9:1 |
| Errores | 6,5:1 | 5,2:1 |
| Avisos, información y éxito | 6,0 a 6,2:1 | 5,6 a 6,7:1 |

| Pauta WCAG 2.1 | Nivel | Cómo se cumple |
|---|---|---|
| 1.4.3 Contraste mínimo | AA | Todos los textos superan 4,5:1 en los dos modos |
| 1.4.1 Uso del color | A | Los errores y estados llevan icono y texto, no solo color |
| 1.4.4 Cambio de tamaño del texto | AA | Ajustes tiene Texto grande, que sube el texto al 130 % sin cortar contenido |
| 1.4.10 Reajuste | AA | Se usa desde 360 px de ancho sin scroll horizontal |
| 2.1.1 Teclado | A | Todo se maneja con teclado y el foco se ve siempre |
| 2.4.1 Evitar bloques | A | Enlace Saltar al contenido al principio de cada página |
| 2.4.6 Encabezados y etiquetas | AA | Cada pantalla tiene su título y cada campo su etiqueta |
| 2.5.5 Tamaño del objetivo | AAA | Botones y controles de 44 px como mínimo |
| 2.3.3 Animación desde interacciones | AAA | Opción Reducir animaciones, que también respeta la preferencia del sistema |
| 3.3.1 y 3.3.3 Errores y sugerencias | A y AA | Mensaje concreto bajo el campo que dice cómo corregirlo |
| 4.1.2 Nombre, función y valor | A | Los botones de icono tienen nombre y los avisos se leen con `aria-live` |
| 4.1.3 Mensajes de estado | AA | El número de resultados y los avisos se anuncian sin mover el foco |

Opciones que la persona puede activar en Ajustes. Se guardan en el navegador y se aplican al momento.

- Modo oscuro, también desde el botón de la luna de la barra.
- Texto grande.
- Lector de tablero, que dice cada jugada en voz alta y deja escribirlas con el teclado.
- Reducir animaciones.
- Sonido y vibración por separado.
- Tema del tablero, piezas, ayudas de jugada y velocidad de las piezas.

![Ajustes con el grupo Accesibilidad y pantalla y las opciones del tablero](docs/img/ajustes.png)

Atajos de teclado.

| Pantalla | Teclas |
|---|---|
| Puzzle | H pista, U deshacer, R repetir y N siguiente puzzle |
| Jugar | Flechas para repasar la partida, H pista, U deshacer y F girar el tablero |

## Aspecto

El aspecto sale del prototipo de Figma. Los colores, los tamaños y los espacios están definidos una sola vez como variables en `src/styles/tokens.css`, y cada componente tiene su propio archivo de estilos con CSS Modules.

| Elemento | Modo claro | Modo oscuro |
|---|---|---|
| Fondo | `#f7f4ec` crema | `#0d1f19` verde muy oscuro |
| Superficie de las tarjetas | `#ffffff` | `#163027` |
| Texto | `#13261f` | `#ede6d3` |
| Acción principal | `#1f7a55` | `#2a845f` |
| Casillas del tablero | `#ede6d3` y `#4c9b78` | Las mismas |

| Uso | Fuente |
|---|---|
| Títulos | Bricolage Grotesque |
| Texto | Figtree |
| Números, reloj y jugadas | JetBrains Mono |

Los espacios van en múltiplos de 4 px, las esquinas son redondeadas y los botones, campos, chips, diálogos y avisos son los mismos componentes de `src/components/ui` en toda la web (`Button`, `TextField`, `FilterChip`, `ConfirmDialog`, `Toast`, `StateMessage` y el resto).

### Modo oscuro

Se activa en Ajustes o con el botón de la luna de la barra. Cambia todos los colores a la vez porque los componentes solo usan variables.

![Puzzle en modo oscuro con el mismo diseño y los colores oscuros](docs/img/modo-oscuro.png)

### Responsive

La web se usa desde 360 px de ancho hasta escritorio. En el móvil el menú pasa a una barra inferior, los filtros se apilan y el tablero ocupa el ancho de la pantalla sin necesidad de hacer scroll para jugar.

![Inicio, Explorar y un puzzle en el móvil con la barra de navegación inferior](docs/img/movil.png)

### Jugar contra la máquina

La pantalla Jugar es una de las interfaces añadidas. Cada bot tiene su retrato, su ELO y una frase que lo describe.

![Pantalla Jugar con la lista de bots por ELO y las opciones de la partida](docs/img/jugar.png)

## Prototipado

El diseño se hizo antes de programar, en [Figma](https://www.figma.com/design/qRjVNYGPw3Gw5tpN3PWTxf). El prototipo tiene 27 pantallas para un móvil de 360 x 800, una página de modo oscuro y una página de estilos y componentes, de la que salen las instancias que se reutilizan en todas las pantallas. Se puede probar en el [prototipo navegable](https://www.figma.com/proto/qRjVNYGPw3Gw5tpN3PWTxf).

![Prototipo de Figma con Inicio, Explorar, Mis colecciones y Perfil](docs/img/prototipo-pantallas.png)

### Pruebas del prototipo

El prototipo tiene seis flujos de inicio para probarlo de principio a fin en el modo presentación de Figma.

| Flujo | Qué se prueba |
|---|---|
| Acceso | Registro e inicio de sesión, con los errores de cada campo |
| Resolver un puzzle | Jugada correcta, jugada incorrecta, pista y puzzle resuelto |
| Mis colecciones | Crear, editar y borrar una colección con su confirmación |
| Avisos | Sin conexión, error del servidor y mensajes de guardado |
| Pantalla protegida | Qué ve una persona sin sesión al entrar en una pantalla privada |
| Enlace roto | La página de error con vuelta al inicio |

![Prototipo con la confirmación antes de borrar, el aviso de colección borrada y las jugadas incorrecta y correcta](docs/img/prototipo-avisos.png)

![Prototipo del formulario con errores, el ejemplo del correo, el contador y el botón deshabilitado](docs/img/prototipo-formularios.png)

### Del prototipo a la web

La web reproduce las pantallas del prototipo con los mismos componentes, colores y fuentes. En escritorio el menú inferior pasa a la barra superior y el contenido se reparte en columnas, y en el móvil se mantiene la barra inferior del prototipo. Las pantallas que no estaban dibujadas, como Mis colecciones, Administración o Importar PGN, están hechas con los mismos componentes y secciones.

![Página no encontrada con el mensaje y el botón para volver al inicio](docs/img/no-encontrada.png)

## Ejecutando las pruebas

### Pruebas automáticas

```bash
npm test
```

Hay 116 pruebas en 27 archivos con Vitest y Testing Library. Cubren los formularios de acceso y registro, la búsqueda y los filtros, la conexión con la API, el puzzle, la lista de jugadas, los ajustes, el PGN, las validaciones y las utilidades. No necesitan el servidor porque las respuestas de la API están simuladas.

```bash
npm run lint
npm run build
```

`npm run lint` revisa el código con ESLint y `npm run build` comprueba los tipos de TypeScript antes de generar la build.

### Lighthouse

Lighthouse en modo móvil sobre la versión de producción servida por HTTPS con `npm run https`.

| Pantalla | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| Inicio | 100 | 100 | 100 | 100 |
| Explorar | 100 | 100 | 100 | 100 |
| Jugar | 100 | 100 | 100 | 100 |
| Ayuda | 99 | 100 | 100 | 100 |

![Informe de Lighthouse de Explorar con 100 en las cuatro categorías](docs/img/lighthouse-explorar.png)

### PWA

| Requisito | Dónde está |
|---|---|
| Service worker | `pwa/sw.js`, registrado al cargar la web. Precarga la aplicación, sirve primero la red para los datos y el manual, y guarda los motores para jugar sin conexión |
| Manifest | `public/manifest.webmanifest` con iconos de 192 y 512 px, icono adaptable y capturas |
| HTTPS | `npm run https` sirve la web por HTTPS y redirige desde HTTP |
| Sin conexión | Si no hay red se abre la última copia guardada y un aviso lo indica. Si nunca se abrió, se muestra `sin-conexion.html` |

Para comprobarlo a mano se abre la web con `npm run preview`, se instala desde el icono de la barra de direcciones y, en las herramientas del navegador, se marca Sin conexión en la pestaña Red antes de recargar.

## Colaboración

El proyecto es individual, pero el trabajo está organizado como en un equipo para que otra persona pueda seguirlo.

- `main` tiene las versiones entregadas, cada una con su etiqueta.
- `develop` junta el trabajo terminado.
- Cada tarea del [tablero](https://github.com/users/partybearcode/projects/2) es un issue con su rama `feature/N-nombre`, `fix/N-nombre`, `docs/N-nombre` o `test/N-nombre`, que sale de `develop`.
- Cada rama se fusiona en `develop` con `Closes #N`, y la tarea pasa por Esperando, En proceso, En revisión y Finalizado. Pasa a Finalizado cuando llega a `main`.
- Las tareas se planifican en seis sprints, del 12 de octubre al 7 de diciembre, y el último es el de la entrega final.

Para colaborar, crea un issue en el tablero, saca la rama desde `develop` con su número, comprueba que pasan `npm run lint` y `npm test`, y fusiónala en `develop` cuando esté revisada.

Proyecto hecho por Raúl Arroyo Santana, 2º DAM, IES El Rincón.

Licencias. Las piezas del tablero son de Cburnett, con licencia CC BY-SA 3.0. Stockfish se distribuye con licencia GPL v3 y maia3-js con licencia MIT.

## Preguntas frecuentes

**¿Necesito el servidor para probar la web?**
Sí para iniciar sesión, explorar las colecciones del servidor y guardar el progreso. Sin servidor la web avisa de que no puede conectar, y se pueden seguir usando Jugar y las colecciones guardadas en el navegador.

**¿Con qué usuario entro?**
Puedes crear una cuenta desde Registro. El administrador se crea al arrancar el servidor por primera vez y sus datos están en el README del backend.

**El servidor está en otro equipo. ¿Cómo lo cambio?**
Copia `.env.example` como `.env`, pon la dirección en `VITE_API_URL` y vuelve a arrancar la web.

**¿Por qué no puedo instalar la app desde el móvil?**
Fuera de `localhost` el navegador solo instala la PWA con HTTPS. Sigue los pasos de mkcert de la [instalación](#versión-de-producción-y-pwa).

**¿Por qué no aparece el tablero Chessnut?**
La conexión por Bluetooth solo funciona en Chrome y Edge, y con la web servida en `localhost` o por HTTPS.

**¿Cómo cambio el manual de ayuda?**
Abre `ayuda/Escaque_ayuda.hnd` con HelpNDoc, edita los temas y genera la documentación HTML con la salida en `public/manual`.

**¿Las pruebas necesitan el servidor?**
No. Las respuestas de la API están simuladas, así que `npm test` funciona sin red.
