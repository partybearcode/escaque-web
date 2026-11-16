import { Link, Navigate, useNavigate } from 'react-router-dom';
import { MiniTablero } from '@/components/board/MiniTablero';
import { Footer } from '@/components/layout/Footer';
import { Logo } from '@/components/layout/Logo';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import styles from './Bienvenida.module.css';

const POSICION_PORTADA = '3r1r1k/ppp2p1p/2n2p2/8/2B4B/7q/PP3P1P/3R2RK w - - 0 1';

const VENTAJAS: { icono: IconName; titulo: string; texto: string }[] = [
  { icono: 'grid', titulo: 'Entrena por temas', texto: 'Mates en 1, 2 y 3, sacrificios y dobles ataques. Filtra por tema y dificultad y elige qué practicar.' },
  { icono: 'star', titulo: 'Sube de nivel', texto: 'Cada acierto cuenta para tu rating y tu racha de días entrenando.' },
  { icono: 'refresh', titulo: 'Web y Android', texto: 'Empieza una colección en el móvil y termínala en el ordenador.' },
];

const PASOS = [
  { titulo: 'Elige una colección', texto: 'Busca por nombre o filtra por tema y dificultad.' },
  { titulo: 'Encuentra la mejor jugada', texto: 'Mueve las piezas. Si te atascas, pide una pista.' },
  { titulo: 'Sigue tu progreso', texto: 'Mira tus puzzles resueltos, tu racha y tu rating en el perfil.' },
];

export function Bienvenida() {
  useDocumentTitle('Bienvenida');
  const { usuario, invitado, entrarComoInvitado } = useAuth();
  const navigate = useNavigate();

  if (usuario || invitado) return <Navigate to="/inicio" replace />;

  function continuarSinCuenta() {
    entrarComoInvitado();
    navigate('/inicio');
  }

  return (
    <div className={styles.pagina}>
      <header className={styles.cabecera}>
        <div className={styles.barra}>
          <Logo />
          <div className={styles.accesos}>
            <ButtonLink to="/login" variant="secundario" pequeno>
              Iniciar sesión
            </ButtonLink>
            <ButtonLink to="/registro" pequeno>
              Crear cuenta
            </ButtonLink>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.texto}>
            <div className={styles.marcaMovil}>
              <Logo conTexto={false} tamano={72} />
              <span className={styles.nombre}>Escaque</span>
            </div>
            <p className={styles.antetitulo}>Puzzles de ajedrez. Web y Android</p>
            <h1 className={styles.titulo}>Afila tu táctica, un puzzle cada día.</h1>
            <p className={styles.descripcion}>
              Resuelve colecciones por tema, sube tu rating y mantén tu racha. Tu progreso se guarda en la web y en el móvil.
            </p>

            <div className={styles.botones}>
              <ButtonLink to="/registro" icon="user">
                Crear cuenta gratis
              </ButtonLink>
              <ButtonLink to="/login" variant="secundario">
                Ya tengo cuenta
              </ButtonLink>
              <Button variant="fantasma" icon="play" onClick={continuarSinCuenta}>
                Entrar como invitado
              </Button>
            </div>

            <ul className={styles.datos}>
              <li>
                <Icon name="grid" size={16} /> 1.440 puzzles de táctica
              </li>
              <li>
                <Icon name="check" size={16} /> Sin anuncios en la web
              </li>
            </ul>
          </div>

          <figure className={styles.puzzle}>
            <figcaption className={styles.puzzleCabecera}>
              <strong>Puzzle del día</strong>
              <span>Juegan blancas. Mate en 1</span>
            </figcaption>
            <div className={styles.tablero}>
              <MiniTablero fen={POSICION_PORTADA} />
            </div>
          </figure>
        </section>

        <section className={styles.ventajas} aria-label="Ventajas">
          {VENTAJAS.map(({ icono, titulo, texto }) => (
            <article key={titulo} className={styles.ventaja}>
              <span className={styles.icono}>
                <Icon name={icono} />
              </span>
              <h2>{titulo}</h2>
              <p>{texto}</p>
            </article>
          ))}
        </section>

        <section className={styles.comoFunciona} aria-labelledby="titulo-como-funciona">
          <div className={styles.contenido}>
            <h2 id="titulo-como-funciona">Cómo funciona</h2>
            <ol className={styles.pasos}>
              {PASOS.map(({ titulo, texto }) => (
                <li key={titulo}>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.llamada}>
          <div>
            <h2>¿Listo para tu primer puzzle?</h2>
            <p>Crear una cuenta es gratis y tardas menos de un minuto.</p>
          </div>
          <ButtonLink to="/registro">Crear cuenta gratis</ButtonLink>
        </section>

        <p className={styles.legal}>
          Al continuar aceptas las condiciones de uso. Sin cuenta tu progreso solo se guarda en este navegador. <Link to="/ayuda">Más información en la ayuda</Link>
        </p>
      </main>

      <div className={styles.pie}>
        <Footer />
      </div>
    </div>
  );
}
