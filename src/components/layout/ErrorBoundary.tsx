import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StateMessage } from '@/components/ui/StateMessage';
import styles from '@/components/ui/Button.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hayError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hayError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hayError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error al mostrar la página', error, info.componentStack);
  }

  render() {
    if (!this.state.hayError) return this.props.children;
    return (
      <StateMessage
        icono="alert"
        titulo="Algo ha fallado"
        nivelTitulo={1}
        accion={
          <a href="/inicio" className={`${styles.button} ${styles.primario}`}>
            Volver al inicio
          </a>
        }
      >
        <p>No hemos podido mostrar esta página. Vuelve al inicio e inténtalo de nuevo.</p>
      </StateMessage>
    );
  }
}
