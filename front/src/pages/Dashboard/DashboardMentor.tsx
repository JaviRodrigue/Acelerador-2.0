import { useState, useEffect } from 'react';
import { Box, Typography, Paper, CircularProgress, Tabs, Tab } from '@mui/material';
import { getDashboardData } from '../../api/dashboard.service';
import { getMyTeams } from '../../api/teams.service';
import { getApiError } from '../../api/auth.service';
import type { EditionDetail } from '../../types/edition';
import type { TeamMine } from '../../types/team';

import MentorTeamView from '../../components/Dashboard/Mentor/MentorTeamView';
import { MilestonesSection } from '../../components/Dashboard/MilestonesSection';
import { MilestoneBar } from '../../components/Dashboard/MilestoneBar';

export default function DashboardMentor() {
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [myTeams, setMyTeams] = useState<TeamMine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabIndex, setTabIndex] = useState(0);

  const fetchDashboardAndTeams = async () => {
    setLoading(true);
    try {
      const dash = await getDashboardData();
      setDetail(dash.currentEditionDetail);
      
      const myTeamsResult = await getMyTeams();
      setMyTeams(myTeamsResult.data);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardAndTeams();
  }, []);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Panel de Mentor</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>
            {myTeams.length > 0 ? 'Resumen de tus equipos a cargo' : 'No tienes equipos asignados en este momento.'}
          </Typography>
        </Box>
        <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 600 }}>
          {detail?.name ?? 'Edición actual'}
        </Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {detail && detail.milestones && detail.milestones.length > 0 && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2, borderColor: '#e0e0e0', bgcolor: '#ffffff' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: '#1a237e' }}>
            Hitos y Entregables del Programa
          </Typography>
          <MilestoneBar milestones={detail.milestones} />
          <Box sx={{ mt: 3 }}>
            <MilestonesSection milestones={detail.milestones} />
          </Box>
        </Paper>
      )}

      {myTeams.length > 0 && (
        <>
          {myTeams.length > 1 && (
            <Paper sx={{ mb: 3 }}>
              <Tabs 
                value={tabIndex} 
                onChange={(_, newValue) => setTabIndex(newValue)}
                variant="scrollable"
                scrollButtons="auto"
              >
                {myTeams.map((team, index) => (
                  <Tab key={team.id} label={`Equipo: ${team.name}`} value={index} />
                ))}
              </Tabs>
            </Paper>
          )}

          {myTeams.map((team, index) => (
            <Box key={team.id} role="tabpanel" hidden={tabIndex !== index}>
              {tabIndex === index && (
                <MentorTeamView team={team} onUpdate={fetchDashboardAndTeams} />
              )}
            </Box>
          ))}
        </>
      )}

      {myTeams.length === 0 && !error && detail && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography color="text.secondary">Estás registrado como mentor pero aún no tienes equipos asignados.</Typography>
        </Paper>
      )}
      
      {!detail && !error && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography color="text.secondary">No hay una edición activa en este momento</Typography>
        </Paper>
      )}
    </Box>
  );
}
