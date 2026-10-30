import { BrowserRouter } from 'react-router-dom';
import { AjustesProvider } from '@/context/AjustesContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollArriba } from '@/routes/ScrollArriba';

export function App() {
  return (
    <AjustesProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <ScrollArriba />
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </AjustesProvider>
  );
}
