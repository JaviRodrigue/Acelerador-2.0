import { useState } from 'react';
import { Box, Typography, Paper, Chip, Grid, Avatar, Button, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { CheckCircle, Block, RestartAlt, ArrowForward } from '@mui/icons-material';
import type { TeamMine, MemberResponse } from '../../../types/team';
import { TEAM_STATUS_LABELS } from '../../../types/team';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS, type ParticipantStatus } from '../../../types/participant';
import { PROJECT_STATUS_LABELS, type ProjectStatus } from '../../../types/project';
import { updateParticipantStatus, getGraduateStatus } from '../../../api/participants.service';
import { updateProject } from '../../../api/projects.service';
import MentorFollowups from './MentorFollowups';

const TEAM_STATUS_CFG: Record<string, { bg: string; color: string }> = {
  FORMING:   { bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:    { bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:  { bg: '#F1F5F9', color: '#475569' },
};

const PROJECT_NEXT_STATUS: Record<string, { next: ProjectStatus; label: string; buttonLabel: string }> = {
  ASSIGNED:       { next: 'IN_DEVELOPMENT', label: 'Iniciar Desarrollo',    buttonLabel: 'Iniciar Desarrollo' },
  IN_DEVELOPMENT: { next: 'PRESENTED',      label: 'Marcar Presentado',    buttonLabel: 'Marcar Presentado' },
  PRESENTED:      { next: 'FINISHED',       label: 'Finalizar Proyecto',   buttonLabel: 'Finalizar Proyecto' },
};

interface ParticipantWithStatus extends MemberResponse {
  participantStatus?: ParticipantStatus;
  participationId?: string;
}

export default function MentorTeamView({ team, onUpdate }: { team: TeamMine, onUpdate: () => void }) {
  const [participantStates, setParticipantStates] = useState<Record<string, { loading: boolean; canGraduate?: boolean; reason?: string }>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [advancingProject, setAdvancingProject] = useState(false);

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

  const handleAdvanceProject = async () => {
    if (!team.project) return;
    const transition = PROJECT_NEXT_STATUS[team.project.status];
    if (!transition) return;
    setAdvancingProject(true);
    try {
      await updateProject(team.project.id, { status: transition.next });
      setConfirmOpen(false);
      onUpdate();
    } catch (e) {
      console.error(e);
    } finally {
      setAdvancingProject(false);
    }
  };

  const participants = (team.participants as ParticipantWithStatus[]) ?? [];
  const projectTransition = team.project ? PROJECT_NEXT_STATUS[team.project.status] : undefined;
  const statusCfg = TEAM_STATUS_CFG[team.status] ?? { bg: '#F1F5F9', color: '#475569' };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Información del Equipo</Typography>
              <Chip
                label={TEAM_STATUS_LABELS[team.status] ?? team.status}
                size="small"
                sx={{ bgcolor: statusCfg.bg, color: statusCfg.color, fontWeight: 600 }}
              />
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
                  label={PROJECT_STATUS_LABELS[team.project.status as ProjectStatus] || team.project.status}
                  color="info"
                  size="small"
                />
              )}
            </Box>
            {team.project ? (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#2c3e50' }}>{team.project.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Este es el proyecto que el equipo se ha comprometido a implementar. Asegúrate de guiar a los participantes a lo largo del desarrollo del mismo.
                </Typography>
                {projectTransition && (
                  <Button
                    variant="contained"
                    startIcon={<ArrowForward />}
                    onClick={() => setConfirmOpen(true)}
                    sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
                  >
                    {projectTransition.buttonLabel}
                  </Button>
                )}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">Aún no tienen un proyecto asignado.</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={confirmOpen} onClose={() => !advancingProject && setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Avanzar estado del proyecto</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            ¿Deseas cambiar el estado de <strong>{team.project && PROJECT_STATUS_LABELS[team.project.status as ProjectStatus]}</strong> a <strong>{projectTransition?.label}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={advancingProject}>Cancelar</Button>
          <Button variant="contained" onClick={handleAdvanceProject} disabled={advancingProject} sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            {advancingProject ? 'Avanzando...' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>

      <MentorFollowups team={team} />
    </Box>
  );
}
