import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  Navigate,
} from "react-router-dom";
import AdminLayout from './layouts/AdminLayout';
import ChampionshipsPage from './pages/championships';
import ExamsPage from './pages/exams';
import AdmitCardsPage from './pages/admitCards';
import AttemptsPage from './pages/attempts';

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<AdminLayout />}>
      <Route index element={<Navigate to="/championships" replace />} />
      <Route path="championships" element={<ChampionshipsPage />} />
      <Route path="exams" element={<ExamsPage />} />
      <Route path="admit-cards" element={<AdmitCardsPage />} />
      <Route path="attempts" element={<AttemptsPage />} />
    </Route>
  )
);
