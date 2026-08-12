import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Box, Toolbar, CircularProgress } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useAuth } from './hooks/useAuth';

// Layout components
import Header from './components/layout/Header.tsx';
import Sidebar from './components/layout/Sidebar.tsx';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';
import LandingPage from './pages/LandingPage';

// Authenticated pages (Dashboard)
import DashboardPage from './pages/DashboardPage.tsx';
import ParticipantesPage from './pages/ParticipantesPage.tsx';
import EdicionesPage from './pages/EdicionesPage.tsx';
import EditionManagePage from './pages/EditionManagePage.tsx';
import OrganizacionesPage from './pages/OrganizacionesPage.tsx';
import EquiposPage from './pages/EquiposPage.tsx';
import TeamDetailPage from './pages/TeamDetailPage.tsx';
import SeguimientoPage from './pages/SeguimientoPage.tsx';
import PerfilPage from './pages/PerfilPage.tsx';
import UsersPage from './pages/UsersPage.tsx';
import ParticipantValidationPage from './pages/ParticipantValidationPage.tsx';
import EvaluacionesPage from './pages/EvaluacionesPage.tsx';
import ProjectPage from './pages/ProjectPage.tsx';
import MentoresPage from './pages/MentoresPage.tsx';
import MisParticipantesONGPage from './pages/MisParticipantesONGPage.tsx';
import ConfiguracionPage from './pages/ConfiguracionPage.tsx';

const drawerWidth = 240;

// Layout for the authenticated area
const DashboardLayout = () => (
  <Box sx={{ display: 'flex' }}>
    <Header />
    <Sidebar />
    <Box
      component="main"
      sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}
    >
      <Toolbar /> {/* Spacer for the fixed AppBar */}
      <Outlet /> {/* Child routes will render here */}
    </Box>
  </Box>
);

const ROUTE_ROLES: Record<string, string[]> = {
  '/participantes': ['MENTOR'],
  '/ediciones': ['ADMIN', 'COMPANY_MANAGER', 'NGO_MANAGER'],
  '/ongs': ['ADMIN', 'NGO_MANAGER'],
  '/validar-participantes': ['NGO_MANAGER'],
  '/mis-participantes': ['NGO_MANAGER'],
  '/usuarios': ['ADMIN'],
  '/evaluaciones': ['JUDGE', 'ADMIN'],
  '/mentores': ['ADMIN', 'COMPANY_MANAGER'],
  '/configuracion': ['ADMIN'],
};

// Component to protect routes
const PrivateRoute = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const path = window.location.pathname;
  const basePath = '/' + path.split('/')[1];
  const allowed = ROUTE_ROLES[basePath];
  if (allowed && !user?.roles?.some(r => allowed.includes(r))) {
    return <Navigate to="/dashboard" replace />;
  }

  return <DashboardLayout />;
};

function App() {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/inicio" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Private routes */}
      <Route element={<PrivateRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/participantes" element={<ParticipantesPage />} />
        <Route path="/ediciones" element={<EdicionesPage />} />
        <Route path="/ediciones/:id" element={<EditionManagePage />} />
        <Route path="/ongs" element={<OrganizacionesPage />} />
        <Route path="/validar-participantes" element={<ParticipantValidationPage />} />
        <Route path="/equipos" element={<EquiposPage />} />
        <Route path="/equipos/:id" element={<TeamDetailPage />} />
        <Route path="/usuarios" element={<UsersPage />} />
        <Route path="/seguimiento" element={<SeguimientoPage />} />
        <Route path="/evaluaciones" element={<EvaluacionesPage />} />
        <Route path="/proyectos/:id" element={<ProjectPage />} />
        <Route path="/mentores" element={<MentoresPage />} />
        <Route path="/mis-participantes" element={<MisParticipantesONGPage />} />
        <Route path="/configuracion" element={<ConfiguracionPage />} />
        <Route path="/perfil" element={<PerfilPage />} />
      </Route>

      {/* Fallback: redirect to welcome page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </LocalizationProvider>
  );
}

export default App;
