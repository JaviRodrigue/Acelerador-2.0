import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Paper, Chip, Avatar, Stack, Divider, CircularProgress,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { getTeam } from '../api/teams.service';
import TeamForum from '../components/equipos/TeamForum';
import { getApiError } from '../api/auth.service';
import type { TeamDetail, TeamStatus } from '../types/team';
import type { ProjectStatus } from '../types/project';
import { TEAM_STATUS_LABELS } from '../types/team';
import { PROJECT_STATUS_LABELS } from '../types/project';

const TEAM_STATUS_CFG: Record<TeamStatus, { bg: string; color: string }> = {
  FORMING: { bg: '#FEF3C7', color: '#D97706' },
  ACTIVE: { bg: '#DCFCE7', color: '#16A34A' },
  WITH_ALERTS: { bg: '#FEE2E2', color: '#DC2626' },
  FINISHED: { bg: '#F1F5F9', color: '#475569' },
};

function projectStatusCfg(status: string) {
  const cfg: Record<string, { bg: string; color: string }> = {
    AVAILABLE: { bg: '#F1F5F9', color: '#475569' },
    ASSIGNED: { bg: '#DBEAFE', color: '#2563EB' },
    IN_DEVELOPMENT: { bg: '#FEF3C7', color: '#D97706' },
    PRESENTED: { bg: '#DCFCE7', color: '#16A34A' },
    FINISHED: { bg: '#DCFCE7', color: '#16A34A' },
  };
  return cfg[status] || { bg: '#F1F5F9', color: '#475569' };
}

export default function TeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTeam(id)
      .then(data => setTeam(data))
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/equipos')} sx={{ mb: 2 }}>
          Volver a equipos
        </Button>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!team) return null;

  const tc = TEAM_STATUS_CFG[team.status];
  const members = team.participants ?? [];
  const mentors = team.mentors ?? [];

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/equipos')} sx={{ mb: 2, color: '#475569' }}>
        Volver a equipos
      </Button>

      <Paper sx={{ borderRadius: 2, border: '1px solid #E2E8F0', p: 3, mb: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {team.name}
          </Typography>
          <Chip label={TEAM_STATUS_LABELS[team.status]} size="small" sx={{ bgcolor: tc.bg, color: tc.color, fontWeight: 700 }} />
          {team.edition && (
            <Chip label={team.edition.name} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
          )}
        </Box>

        <Stack spacing={3}>
          {/* Project */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
              Proyecto
            </Typography>
            {team.project ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body1">{team.project.title}</Typography>
                <Chip
                  label={PROJECT_STATUS_LABELS[team.project.status as ProjectStatus] || team.project.status}
                  size="small"
                  sx={{ bgcolor: projectStatusCfg(team.project.status).bg, color: projectStatusCfg(team.project.status).color, fontWeight: 600 }}
                />
              </Box>
            ) : (
              <Typography variant="body1" color="text.secondary">Sin proyecto asignado</Typography>
            )}
          </Box>

          <Divider />

          {/* Mentors */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
              {mentors.length === 1 ? 'Mentor' : 'Mentores'} ({mentors.length})
            </Typography>
            {mentors.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Sin mentores asignados</Typography>
            ) : (
              <Stack spacing={1}>
                {mentors.map(tm => {
                  const m = tm.mentor;
                  return (
                    <Box key={tm.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'primary.main' }}>
                        {m.user.firstName.charAt(0)}{m.user.lastName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {m.user.firstName} {m.user.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {m.user.email}{m.organization ? ` · ${m.organization.name}` : ''}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>

          <Divider />

          {/* Participants */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
              Participantes ({members.length})
            </Typography>
            {members.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Sin participantes</Typography>
            ) : (
              <Stack spacing={1}>
                {members.map(tp => {
                  const p = tp.participant;
                  return (
                    <Box key={tp.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'grey.400' }}>
                        {p.user.firstName.charAt(0)}{p.user.lastName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {p.user.firstName} {p.user.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {p.user.email}{p.organization ? ` · ${p.organization.name}` : ''}
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Stack>
      </Paper>

      <TeamForum teamId={id!} />
    </Box>
  );
}
