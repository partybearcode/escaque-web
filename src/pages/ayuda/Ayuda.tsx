import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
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
      'En esta versión la cuenta se guarda solo en este navegador, y la contraseña se guarda cifrada. Si borras los datos del navegador tendrás que volver a registrarte.',
  },
  {
    pregunta: '¿Qué es el rating?',
    respuesta:
      'Es un número que mide tu nivel táctico, como el Elo de los torneos. Empiezas en 1200. Cada puzzle también tiene su rating, así que ganar uno difícil suma más que ganar uno fácil.',
  },
  {
    pregunta: 'Me sale el aviso "Te has quedado sin conexión"',
    respuesta:
      'Tu dispositivo ha perdido internet. Puedes seguir viendo las páginas que ya abriste. Cuando vuelva la conexión el aviso desaparece solo.',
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
          </section>

          <section id="primeros-pasos" className={styles.seccion}>
            <h2>Primeros pasos</h2>
            <ol className={styles.pasos}>
              <li>
                Entra en <Link to="/explorar">Explorar</Link> y busca una colección por nombre o filtra por tema.
              </li>
              <li>Abre la colección y pulsa Empezar o cualquiera de sus puzzles.</li>
              <li>
                Mueve arrastrando la pieza o tocándola y después la casilla. Los puntos marcan a dónde puede ir. Si te atascas, pide una pista o
                deshaz tu última jugada.
              </li>
              <li>
                Activa el modo oscuro en <Link to="/ajustes">Ajustes</Link> o, en el ordenador, con la luna de la cabecera.
              </li>
              <li>
                <Link to="/registro">Crea una cuenta</Link> para que tus resultados cuenten en tu perfil.
              </li>
            </ol>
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
                En <Link to="/ajustes">Ajustes</Link> puedes activar el modo oscuro, el texto grande y reducir las animaciones. En el ordenador, la luna
                de la cabecera cambia el modo oscuro en un clic.
              </li>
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
              Piezas del tablero: Cburnett, CC BY-SA 3.0, a través de react-chessboard (MIT). Iconos: Material Design
              (Apache 2.0). Fuentes: Bricolage Grotesque, Figtree y JetBrains Mono (SIL Open Font License).
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
