import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import DashboardAdmin from './Dashboard/DashboardAdmin';
import DashboardParticipant from './Dashboard/DashboardParticipant';
import DashboardMentor from './Dashboard/DashboardMentor';
import DashboardJudge from './Dashboard/DashboardJudge';
import DashboardCompanyManager from './Dashboard/DashboardCompanyManager';
import DashboardNGOManager from './Dashboard/DashboardNGOManager';

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (!user) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  const isAdmin = user.roles?.includes('ADMIN');
  const isJudge = user.roles?.includes('JUDGE');
  const isParticipant = user.roles?.includes('PARTICIPANT');
  const isMentor = user.roles?.includes('MENTOR');
  const isCompanyManager = user.roles?.includes('COMPANY_MANAGER');
  const isNGOManager = user.roles?.includes('NGO_MANAGER');

  if (isAdmin) {
    return <DashboardAdmin />;
  }

  if (isJudge) {
    return <DashboardJudge />;
  }
  
  if (isCompanyManager) {
    return <DashboardCompanyManager />;
  }

  if (isNGOManager) {
    return <DashboardNGOManager />;
  }

  if (isParticipant) {
    return <DashboardParticipant />;
  }
  
  if (isMentor) {
    return <DashboardMentor />;
  }

  return <Box sx={{ p: 3 }}>No tienes acceso a ningún dashboard.</Box>;
}