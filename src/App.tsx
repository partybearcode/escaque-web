import { BrowserRouter } from 'react-router-dom';
import { AjustesProvider } from '@/context/AjustesContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollArriba } from '@/routes/ScrollArriba';

export function App() {
  return (
    <AjustesProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollArriba />
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </AjustesProvider>
  );
}
