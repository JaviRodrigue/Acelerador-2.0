import { useState, useEffect } from 'react';
import { Box, Typography, Paper, CircularProgress, Chip, Grid, Avatar } from '@mui/material';
import { getDashboardData } from '../../api/dashboard.service';
import { getMyParticipationStatus } from '../../api/participants.service';
import { getMyTeams } from '../../api/teams.service';
import { getApiError } from '../../api/auth.service';
import type { EditionDetail } from '../../types/edition';
import type { EditionParticipant } from '../../types/participant';
import type { TeamMine } from '../../types/team';

import { EditionProgress } from '../../components/Dashboard/EditionProgress';
import { MilestonesSection } from '../../components/Dashboard/MilestonesSection';
import { MilestoneBar } from '../../components/Dashboard/MilestoneBar';

const PARTICIPANT_STATUS_LABELS: Record<string, string> = {
  REGISTERED: 'Registrado',
  PENDING_VALIDATION: 'Pendiente de validación',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  ASSIGNED: 'Asignado a equipo',
  ACTIVE: 'Activo',
  FINISHED: 'Finalizado'
};

const PARTICIPANT_STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'warning' | 'success' | 'error'> = {
  REGISTERED: 'default',
  PENDING_VALIDATION: 'warning',
  APPROVED: 'info',
  REJECTED: 'error',
  ASSIGNED: 'primary',
  ACTIVE: 'success',
  FINISHED: 'default'
};

const TEAM_STATUS_LABELS: Record<string, string> = {
  FORMING: 'En armado',
  ACTIVE: 'Activo',
  FINISHED: 'Finalizado'
};

const TEAM_STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'warning' | 'success'> = {
  FORMING: 'info',
  ACTIVE: 'success',
  FINISHED: 'default'
};

const PROJECT_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  ASSIGNED: 'Asignado',
  IN_DEVELOPMENT: 'En desarrollo',
  PRESENTED: 'Presentado',
  FINISHED: 'Finalizado',
  REJECTED: 'Desaprobado',
};

const PROJECT_STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'warning' | 'success' | 'error'> = {
  AVAILABLE: 'default',
  ASSIGNED: 'info',
  IN_DEVELOPMENT: 'primary',
  PRESENTED: 'primary',
  FINISHED: 'success',
  REJECTED: 'error',
};

import { getTeamMilestones } from '../../api/team-milestone.service';
import type { TeamMilestone } from '../../types/team_milestone';

export default function DashboardParticipant() {
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [myStatus, setMyStatus] = useState<EditionParticipant | null>(null);
  const [myTeam, setMyTeam] = useState<TeamMine | null>(null);
  const [teamMilestones, setTeamMilestones] = useState<TeamMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getDashboardData()
      .then((dash) => {
        setDetail(dash.currentEditionDetail);
        return Promise.all([
          getMyParticipationStatus().catch(() => null),
          getMyTeams().catch(() => ({ data: [] as TeamMine[] })),
        ]);
      })
      .then(async ([status, teamsResult]) => {
        setMyStatus(status);
        const teams = teamsResult.data;
        if (teams && teams.length > 0) {
          setMyTeam(teams[0]);
          try {
            const ms = await getTeamMilestones(teams[0].id);
            setTeamMilestones(ms);
          } catch (e) {
            console.error(e);
          }
        }
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Panel de Participante</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Tu progreso y equipo</Typography>
        </Box>
        <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 600 }}>
          {detail?.name ?? 'Edición actual'}
        </Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {myStatus && (
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>Estado de Participación</Typography>
            <Chip 
              label={PARTICIPANT_STATUS_LABELS[myStatus.status] || myStatus.status} 
              color={PARTICIPANT_STATUS_COLORS[myStatus.status] || 'default'} 
              sx={{ fontWeight: 'bold' }} 
            />
          </Box>
        </Paper>
      )}

      {myTeam ? (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>Mi Equipo: {myTeam.name}</Typography>
                <Chip 
                  label={TEAM_STATUS_LABELS[myTeam.status] || myTeam.status} 
                  color={TEAM_STATUS_COLORS[myTeam.status] || 'default'} 
                  size="small"
                />
              </Box>
              
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Participantes</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {myTeam.participants.map(p => (
                  <Chip 
                    key={p.id} 
                    avatar={<Avatar src={p.avatarUrl}>{p.firstName[0]}</Avatar>} 
                    label={`${p.firstName} ${p.lastName}`} 
                    variant="outlined" 
                  />
                ))}
              </Box>

              <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Mentores asignados</Typography>
              {myTeam.mentors.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {myTeam.mentors.map(m => (
                    <Chip 
                      key={m.id} 
                      avatar={<Avatar src={m.avatarUrl}>{m.firstName[0]}</Avatar>} 
                      label={`${m.firstName} ${m.lastName}`} 
                      color="primary" 
                      variant="outlined" 
                    />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">Sin mentores asignados</Typography>
              )}
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>Proyecto Asignado</Typography>
                {myTeam.project && (
                  <Chip 
                    label={PROJECT_STATUS_LABELS[myTeam.project.status] || myTeam.project.status} 
                    color={PROJECT_STATUS_COLORS[myTeam.project.status] || 'default'} 
                    size="small"
                  />
                )}
              </Box>
              {myTeam.project ? (
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>{myTeam.project.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tu equipo está encargado de desarrollar e implementar este proyecto.
                  </Typography>
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">Aún no tienen un proyecto asignado.</Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      ) : (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#e0e0e0', mb: 3, textAlign: 'center' }}>
          <Typography color="text.secondary">
            Todavía no tenés un equipo asignado. Esperá a que un administrador te asigne a uno.
          </Typography>
        </Paper>
      )}

      {detail ? (
        <>
          <EditionProgress detail={detail} />

          <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
            <Paper variant="outlined" sx={{ flex: '1 1 360px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Próximos hitos</Typography>
              <MilestonesSection milestones={detail.milestones} teamMilestones={teamMilestones} teamId={myTeam?.id} onMilestoneDelivered={(ms) => {
                setTeamMilestones(prev => {
                  const existing = prev.find(m => m.milestoneId === ms.milestoneId);
                  if (existing) {
                    return prev.map(m => m.milestoneId === ms.milestoneId ? ms : m);
                  }
                  return [...prev, ms];
                });
              }} />
            </Paper>
            <Paper variant="outlined" sx={{ flex: '1 1 280px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Progreso de hitos</Typography>
              <MilestoneBar milestones={detail.milestones} teamMilestones={teamMilestones} />
            </Paper>
          </Box>
        </>
      ) : (
        !error && (
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography color="text.secondary">No hay una edición activa en este momento</Typography>
          </Paper>
        )
      )}
    </Box>
  );
}
