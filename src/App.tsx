import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from '@/routes/AppRoutes';
import { ScrollArriba } from '@/routes/ScrollArriba';

export function App() {
  return (
    <BrowserRouter>
      <ScrollArriba />
      <AppRoutes />
    </BrowserRouter>
  );
}
