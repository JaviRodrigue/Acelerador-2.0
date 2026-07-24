import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import DashboardAdmin from './Dashboard/DashboardAdmin';
import DashboardParticipant from './Dashboard/DashboardParticipant';
import DashboardMentor from './Dashboard/DashboardMentor';
import DashboardJudge from './Dashboard/DashboardJudge';

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (!user) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  const isJudge = user.roles?.includes('JUDGE');
  const isParticipant = user.roles?.includes('PARTICIPANT');
  const isMentor = user.roles?.includes('MENTOR');
  // Si no es juez, participante ni mentor, por defecto le mostramos el dashboard admin
  const isAdmin = user.roles?.includes('ADMIN') || (!isJudge && !isParticipant && !isMentor);

  if (isJudge) {
    return <DashboardJudge />;
  }
  
  if (isParticipant) {
    return <DashboardParticipant />;
  }
  
  if (isMentor) {
    return <DashboardMentor />;
  }
  
  if (isAdmin) {
    return <DashboardAdmin />;
  }

  return <Box sx={{ p: 3 }}>No tienes acceso a ningún dashboard.</Box>;
}
