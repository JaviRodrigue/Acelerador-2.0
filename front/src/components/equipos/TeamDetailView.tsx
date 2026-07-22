import React from 'react';
import {
  Box, Paper, Typography, Avatar, Chip, Divider, Stack, Button,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { TeamMine, TeamStatus } from '../../types/team';
import type { ProjectStatus } from '../../types/project';
import { TEAM_STATUS_LABELS } from '../../types/team';
import { PROJECT_STATUS_LABELS } from '../../types/project';
import TeamForum from './TeamForum';

interface TeamDetailViewProps {
  team: TeamMine;
  currentUserId: string;
  isMentor?: boolean;
}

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

const TeamDetailView: React.FC<TeamDetailViewProps> = ({ team, currentUserId, isMentor }) => {
  const navigate = useNavigate();
  const tc = TEAM_STATUS_CFG[team.status];
  const members = team.participants;
  const mentors = team.mentors;

  return (
    <Paper sx={{ borderRadius: 2, border: '1px solid #E2E8F0', p: 3, mb: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {team.name}
        </Typography>
        <Chip
          label={TEAM_STATUS_LABELS[team.status]}
          size="small"
          sx={{ bgcolor: tc.bg, color: tc.color, fontWeight: 700 }}
        />
        {isMentor && (
          <Button size="small" variant="outlined" onClick={() => navigate(`/equipos/${team.id}`)}>
            Gestionar equipo
          </Button>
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
              {(() => {
                const pc = projectStatusCfg(team.project.status);
                return (
                  <Chip
                    label={PROJECT_STATUS_LABELS[team.project.status as ProjectStatus] || team.project.status}
                    size="small"
                    sx={{ bgcolor: pc.bg, color: pc.color, fontWeight: 600 }}
                  />
                );
              })()}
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
              {mentors.map(m => (
                <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'primary.main' }}>
                    {m.firstName.charAt(0)}{m.lastName.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {m.firstName} {m.lastName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">{m.email}</Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        <Divider />

        {/* Participants */}
        <Box>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
            Participantes ({members.length})
          </Typography>
          <Stack spacing={1}>
            {members.map(m => (
              <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: m.id === currentUserId ? 'secondary.main' : 'grey.400' }}>
                  {m.firstName.charAt(0)}{m.lastName.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {m.firstName} {m.lastName}
                    {m.id === currentUserId && (
                      <Typography component="span" variant="caption" sx={{ color: 'secondary.main', ml: 1, fontWeight: 700 }}>
                        (tú)
                      </Typography>
                    )}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">{m.email}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>

        <Divider />

        <Box>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
            Foro del Equipo
          </Typography>
          <TeamForum teamId={team.id} />
        </Box>
      </Stack>
    </Paper>
  );
};

export default TeamDetailView;
