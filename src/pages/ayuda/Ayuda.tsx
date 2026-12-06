import { Link } from 'react-router-dom';
import { JUEGOS_PIEZAS } from '@/components/board/juegosPiezas';
import { PageHeader } from '@/components/layout/PageHeader';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FormularioContacto } from './FormularioContacto';
import styles from './Ayuda.module.css';

const PREGUNTAS = [
  {
    pregunta: '¿Necesito una cuenta para jugar?',
    respuesta:
      'No. Puedes explorar y resolver cualquier colección pública sin registrarte. La cuenta sirve para guardar tu rating, tu racha de días y crear tus propias colecciones.',
  },
  {
    pregunta: '¿Dónde se guardan mis datos?',
    respuesta:
      'Tu cuenta, tu rating, tus intentos y tus colecciones se guardan en el servidor de Escaque, y la contraseña se guarda cifrada. Solo los PGN que importas tú se quedan en este navegador.',
  },
  {
    pregunta: '¿Qué es el rating?',
    respuesta:
      'Es un número que mide tu nivel táctico, como el Elo de los torneos. Empiezas en 1200. Cada puzzle también tiene su rating, así que ganar uno difícil suma más que ganar uno fácil.',
  },
  {
    pregunta: '¿Por qué mi PGN no sube al servidor?',
    respuesta:
      'Solo los administradores pueden añadir colecciones oficiales a la base de datos, para que todos tengan puzzles revisados. Tus PGN se guardan en este navegador y puedes jugarlos igual, pero no cambian tu rating.',
  },
  {
    pregunta: 'Mi PGN dice que no tiene puzzles',
    respuesta:
      'Cada partida necesita la etiqueta FEN con la posición inicial y al menos una jugada. Las partidas desde la posición inicial normal se descartan. Al importar verás el motivo de cada partida descartada.',
  },
  {
    pregunta: '¿Por qué no puedo editar una colección de Explorar?',
    respuesta:
      'Las colecciones oficiales las mantiene el equipo de Escaque y las de otros usuarios son suyas. Puedes crear una tuya en Mis colecciones y añadirle los puzzles que quieras.',
  },
  {
    pregunta: 'Me sale el aviso "No podemos conectar con el servidor"',
    respuesta:
      'La web no consigue hablar con el servidor de Escaque. Comprueba tu conexión y pulsa Reintentar. Si sigue igual, el servidor puede estar apagado o en mantenimiento.',
  },
  {
    pregunta: 'Me sale el aviso "Te has quedado sin conexión"',
    respuesta: 'Tu dispositivo ha perdido internet. Puedes seguir viendo las páginas que ya abriste. Cuando vuelva la conexión el aviso desaparece solo.',
  },
  {
    pregunta: '¿Qué pasa si me equivoco en un puzzle?',
    respuesta:
      'Verás tu jugada un momento marcada en rojo y después la deshacemos para que lo intentes otra vez. La pista va en dos pasos: primero parpadea la pieza que tienes que mover y, si vuelves a pedirla, una flecha marca la jugada.',
  },
  {
    pregunta: '¿Cómo cambio el aspecto del tablero?',
    respuesta:
      'En Ajustes, grupo Tablero, eliges entre cinco colores y cinco juegos de piezas, quitas o pones las coordenadas y los puntos de las jugadas posibles, cambias la velocidad de las piezas y decides si pasar solo al siguiente puzzle.',
  },
  {
    pregunta: '¿Puedo instalar Escaque en el móvil?',
    respuesta:
      'Sí. La web es una aplicación progresiva (PWA): en Chrome o Edge abre el menú y elige Instalar aplicación. Se abrirá como una app y las pantallas ya visitadas funcionan sin conexión.',
  },
];

export function Ayuda() {
  useDocumentTitle('Ayuda');

  return (
    <>
      <PageHeader titulo="Centro de ayuda" subtitulo="Todo lo que necesitas para empezar a entrenar con Escaque." />

      <div className={styles.distribucion}>
        <nav className={styles.indice} aria-label="Secciones de la ayuda">
          <ul>
            <li>
              <a href="#que-es">Qué es Escaque</a>
            </li>
            <li>
              <a href="#primeros-pasos">Primeros pasos</a>
            </li>
            <li>
              <a href="#colecciones">Tus colecciones</a>
            </li>
            <li>
              <a href="#preguntas">Preguntas frecuentes</a>
            </li>
            <li>
              <a href="#accesibilidad">Accesibilidad</a>
            </li>
            <li>
              <a href="#contacto">Contacto</a>
            </li>
            <li>
              <a href="#licencias">Licencias</a>
            </li>
          </ul>
        </nav>

        <div className={styles.contenido}>
          <section id="que-es" className={styles.seccion}>
            <h2>Qué es Escaque</h2>
            <p>
              Escaque es un entrenador de táctica de ajedrez. Un puzzle es una posición de una partida en la que existe una jugada ganadora: tu objetivo es
              encontrarla. Los puzzles se agrupan en colecciones por tema y dificultad.
            </p>
            <p>El manual de usuario explica paso a paso cada pantalla, con capturas, un buscador y un índice de palabras clave.</p>
            <ButtonLink to="/manual/index.html" reloadDocument variant="secundario" icon="help">
              Abrir el manual de usuario
            </ButtonLink>
          </section>

          <section id="primeros-pasos" className={styles.seccion}>
            <h2>Primeros pasos</h2>
            <ol className={styles.pasos}>
              <li>
                Entra en <Link to="/explorar">Explorar</Link> y busca una colección por nombre o filtra por tema.
              </li>
              <li>Abre la colección y pulsa Empezar o cualquiera de sus puzzles.</li>
              <li>
                Mueve arrastrando la pieza o tocándola y después la casilla. Los puntos marcan a dónde puede ir. Si te atascas, pide una pista o deshaz tu
                última jugada.
              </li>
              <li>
                Activa el modo oscuro en <Link to="/ajustes">Ajustes</Link> o, en el ordenador, con la luna de la cabecera.
              </li>
              <li>
                <Link to="/registro">Crea una cuenta</Link> para que tus resultados cuenten en tu perfil.
              </li>
            </ol>
          </section>

          <section id="colecciones" className={styles.seccion}>
            <h2>Tus colecciones</h2>
            <p>
              Con una cuenta tienes la página <Link to="/mis-colecciones">Mis colecciones</Link>, donde puedes guardar puzzles de dos formas:
            </p>
            <ul>
              <li>
                <strong>En tu cuenta.</strong> Crea una colección, dale nombre y elige si es pública. Después ábrela y pulsa Añadir puzzles para buscarlos por
                tema y dificultad, o quítalos con la papelera. Las públicas aparecen en Explorar para todos.
              </li>
              <li>
                <strong>Solo en este navegador.</strong> Pulsa Importar PGN y elige un fichero de hasta 20 MB. Cada partida con posición FEN y jugadas se
                convierte en un puzzle. Se guarda en este navegador, sin subirlo, y aparece con la etiqueta Solo en este navegador.
              </li>
            </ul>
            <p>Los administradores importan los PGN oficiales al servidor desde su página de administración.</p>
          </section>

          <section id="preguntas" className={styles.seccion}>
            <h2>Preguntas frecuentes</h2>
            <div className={styles.preguntas}>
              {PREGUNTAS.map(({ pregunta, respuesta }) => (
                <details key={pregunta} className={styles.pregunta}>
                  <summary>
                    {pregunta}
                    <Icon name="chevron" />
                  </summary>
                  <p>{respuesta}</p>
                </details>
              ))}
            </div>
          </section>

          <section id="accesibilidad" className={styles.seccion}>
            <h2>Accesibilidad</h2>
            <ul>
              <li>Toda la web se puede usar con el teclado: Tab para avanzar, Enter para activar y Escape para cerrar los diálogos.</li>
              <li>El enlace Saltar al contenido aparece al pulsar Tab al entrar en cualquier página.</li>
              <li>
                En <Link to="/ajustes">Ajustes</Link> puedes activar el modo oscuro, el texto un 30 % más grande, reducir las animaciones y quitar el sonido o
                la vibración. En el ordenador, la luna de la cabecera cambia el modo oscuro en un clic.
              </li>
              <li>
                Con el lector de pantalla activado, cada jugada y cada casilla que tocas se dice en voz alta, y debajo del tablero puedes escribir la jugada
                (por ejemplo Cf3 o g1f3) o pedir que te describa la posición.
              </li>
              <li>En los puzzles hay atajos: H pide una pista, U deshace, R repite y N pasa al siguiente.</li>
              <li>Los errores de los formularios se indican con texto e icono, no solo con color.</li>
            </ul>
          </section>

          <section id="contacto" className={styles.seccion}>
            <h2>Contacto</h2>
            <p>¿No encuentras la respuesta? Escríbenos y te contestaremos en tu correo.</p>
            <FormularioContacto />
          </section>

          <section id="licencias" className={styles.seccion}>
            <h2>Licencias</h2>
            <p>
              Piezas clásicas: Cburnett, CC BY-SA 3.0, a través de react-chessboard (MIT). Iconos: Material Design (Apache 2.0). Fuentes: Bricolage Grotesque,
              Figtree y JetBrains Mono (SIL Open Font License).
            </p>
            <ul>
              {Object.values(JUEGOS_PIEZAS)
                .filter(({ autor }) => autor !== 'react-chessboard')
                .map(({ nombre, autor, licencia }) => (
                  <li key={nombre}>
                    Piezas {nombre}: {autor}, {licencia}.
                  </li>
                ))}
              <li>Retratos de los bots: estilo Lorelei de Lisa Wischofsky, CC0 1.0, generados con DiceBear (MIT).</li>
              <li>Motores de juego: Stockfish (GPLv3) y Maia 3 (MIT).</li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
