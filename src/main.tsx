import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fuentes.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App';
import { precargarPagina } from './routes/paginas';
import { registrarServiceWorker } from './registrarServiceWorker';
import { activarSonidos } from './utils/sonidos';

registrarServiceWorker();
activarSonidos();

precargarPagina(window.location.pathname).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
