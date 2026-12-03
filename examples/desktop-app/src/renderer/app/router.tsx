import { HashRouter, Route, Routes } from 'react-router';
import { HomePage } from '@/pages/home';

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </HashRouter>
  );
}
