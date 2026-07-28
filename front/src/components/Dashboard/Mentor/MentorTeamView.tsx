import { useState } from 'react';
import { Box, Typography, Paper, Chip, Grid, Avatar, FormControl, InputLabel, Select, MenuItem, Button, Tooltip } from '@mui/material';
import { CheckCircle, Block, RestartAlt } from '@mui/icons-material';
import type { TeamMine, MemberResponse } from '../../../types/team';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS, type ParticipantStatus } from '../../../types/participant';
import { updateTeam, updateTeamStatus } from '../../../api/teams.service';
import { updateParticipantStatus, getGraduateStatus } from '../../../api/participants.service';
import MentorFollowups from './MentorFollowups';

const TEAM_STATUS_LABELS: Record<string, string> = {
  FORMING: 'En armado',
  ACTIVE: 'Activo',
  WITH_ALERTS: 'Con alertas',
  FINISHED: 'Finalizado'
};

const TEAM_ALLOWED_TRANSITIONS: Record<string, string[]> = {
  FORMING:     ['ACTIVE'],
  ACTIVE:      ['WITH_ALERTS', 'FINISHED'],
  WITH_ALERTS: ['ACTIVE', 'FINISHED'],
  FINISHED:    [],
};

const PROJECT_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  ASSIGNED: 'Asignado',
  IN_DEVELOPMENT: 'En desarrollo',
  PRESENTED: 'Presentado',
  FINISHED: 'Finalizado',
};

interface ParticipantWithStatus extends MemberResponse {
  participantStatus?: ParticipantStatus;
  participationId?: string;
}

export default function MentorTeamView({ team, onUpdate }: { team: TeamMine, onUpdate: () => void }) {
  const [status, setStatus] = useState(team.status);
  const [updating, setUpdating] = useState(false);
  const [participantStates, setParticipantStates] = useState<Record<string, { loading: boolean; canGraduate?: boolean; reason?: string }>>({});

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus as any);
    setUpdating(true);
    try {
      await updateTeamStatus(team.id, newStatus);
      onUpdate();
    } catch (e) {
      console.error(e);
      setStatus(team.status);
    } finally {
      setUpdating(false);
    }
  };

  const handleParticipantStatus = async (participant: ParticipantWithStatus, newStatus: ParticipantStatus) => {
    if (!participant.participationId) return;
    setParticipantStates(prev => ({ ...prev, [participant.id]: { loading: true } }));
    try {
      await updateParticipantStatus(participant.participationId, newStatus);
      onUpdate();
    } catch (e) {
      console.error(e);
    } finally {
      setParticipantStates(prev => ({ ...prev, [participant.id]: { loading: false } }));
    }
  };

  const handleCheckGraduate = async (participant: ParticipantWithStatus) => {
    if (!participant.participationId) return;
    setParticipantStates(prev => ({ ...prev, [participant.id]: { loading: true } }));
    try {
      const result = await getGraduateStatus(participant.participationId);
      setParticipantStates(prev => ({ ...prev, [participant.id]: { loading: false, canGraduate: result.canGraduate, reason: result.reason } }));
    } catch (e) {
      console.error(e);
      setParticipantStates(prev => ({ ...prev, [participant.id]: { loading: false } }));
    }
  };

  const participants = (team.participants as ParticipantWithStatus[]) ?? [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Información del Equipo</Typography>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={status}
                  label="Estado"
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updating}
                  sx={{
                    bgcolor:
                      status === 'ACTIVE' ? '#e8f5e9' :
                      status === 'WITH_ALERTS' ? '#fff3e0' :
                      status === 'FINISHED' ? '#eeeeee' : '#e3f2fd'
                  }}
                >
                  {(TEAM_ALLOWED_TRANSITIONS[status] ?? []).map(key => (
                    <MenuItem key={key} value={key}>{TEAM_STATUS_LABELS[key]}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Participantes</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
              {participants.map(p => {
                const ps = p.participantStatus as ParticipantStatus | undefined;
                const state = participantStates[p.id];
                const colorCfg = ps ? PARTICIPANT_STATUS_COLORS[ps] ?? { bg: '#F1F5F9', color: '#475569' } : { bg: '#F1F5F9', color: '#475569' };

                return (
                  <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Chip
                      avatar={<Avatar src={p.avatarUrl}>{p.firstName[0]}</Avatar>}
                      label={`${p.firstName} ${p.lastName}`}
                      variant="outlined"
                      size="small"
                    />
                    {ps && (
                      <Chip
                        label={PARTICIPANT_STATUS_LABELS[ps] ?? ps}
                        size="small"
                        sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 600, fontSize: 11 }}
                      />
                    )}
                    {ps === 'ACTIVE' && (
                      <>
                        <Tooltip title={state?.canGraduate === false ? state.reason : 'Marcar como finalizado'}>
                          <span>
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              startIcon={<CheckCircle />}
                              disabled={state?.loading}
                              onClick={() => {
                                if (state?.canGraduate) {
                                  handleParticipantStatus(p, 'FINISHED');
                                } else {
                                  handleCheckGraduate(p);
                                }
                              }}
                              sx={{ minWidth: 0, py: 0.3 }}
                            >
                              Finalizar
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip title="Marcar como inactivo">
                          <span>
                            <Button
                              size="small"
                              variant="outlined"
                              color="warning"
                              startIcon={<Block />}
                              disabled={state?.loading}
                              onClick={() => handleParticipantStatus(p, 'INACTIVE')}
                              sx={{ minWidth: 0, py: 0.3 }}
                            >
                              Inactivo
                            </Button>
                          </span>
                        </Tooltip>
                      </>
                    )}
                    {ps === 'INACTIVE' && (
                      <Tooltip title="Reactivar participante">
                        <span>
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            startIcon={<RestartAlt />}
                            disabled={state?.loading}
                            onClick={() => handleParticipantStatus(p, 'ACTIVE')}
                            sx={{ minWidth: 0, py: 0.3 }}
                          >
                            Reactivar
                          </Button>
                        </span>
                      </Tooltip>
                    )}
                    {ps === 'FINISHED' && (
                      <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        Finalizado
                      </Typography>
                    )}
                  </Box>
                );
              })}
              {participants.length === 0 && <Typography variant="body2" color="text.secondary">No hay participantes asignados.</Typography>}
            </Box>

            <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Otros Mentores</Typography>
            {team.mentors.length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {team.mentors.map(m => (
                  <Chip
                    key={m.id}
                    avatar={<Avatar src={m.avatarUrl}>{m.firstName[0]}</Avatar>}
                    label={`${m.firstName} ${m.lastName}`}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">Solo tú estás asignado a este equipo.</Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Proyecto Asignado</Typography>
              {team.project && (
                <Chip
                  label={PROJECT_STATUS_LABELS[team.project.status] || team.project.status}
                  color="info"
                  size="small"
                />
              )}
            </Box>
            {team.project ? (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#2c3e50' }}>{team.project.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Este es el proyecto que el equipo se ha comprometido a implementar. Asegúrate de guiar a los participantes a lo largo del desarrollo del mismo.
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">Aún no tienen un proyecto asignado.</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Módulo de Seguimiento */}
      <MentorFollowups team={team} />
    </Box>
  );
}
