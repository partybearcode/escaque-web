import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from '@/context/ToastContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollArriba } from '@/routes/ScrollArriba';

export function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <ScrollArriba />
        <AppRoutes />
      </BrowserRouter>
    </ToastProvider>
  );
}
