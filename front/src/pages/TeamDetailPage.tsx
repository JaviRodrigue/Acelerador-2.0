import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Paper, Chip, Avatar, Stack, Divider, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Tooltip,
  FormControl, InputLabel, Select, MenuItem, IconButton,
} from '@mui/material';
import { ArrowBack, PersonAdd, Close, Block, RestartAlt } from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { getTeam, assignParticipant, removeParticipant, assignMentor, removeMentor } from '../api/teams.service';
import { getParticipants, updateParticipantStatus } from '../api/participants.service';
import { getMentors } from '../api/mentors.service';
import { getProjects, assignProjectToTeam } from '../api/projects.service';
import { getEdition } from '../api/editions.service';
import type { EditionStatus } from '../types/edition';
import TeamForum from '../components/equipos/TeamForum';
import { getApiError } from '../api/auth.service';
import type { TeamDetail, TeamStatus } from '../types/team';
import type { ProjectStatus, Project } from '../types/project';
import type { EditionParticipant, ParticipantStatus } from '../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../types/participant';
import type { EditionMentor } from '../types/mentor';
import { TEAM_STATUS_LABELS } from '../types/team';
import { PROJECT_STATUS_LABELS } from '../types/project';

const TEAM_STATUS_CFG: Record<TeamStatus, { bg: string; color: string }> = {
  FORMING: { bg: '#FEF3C7', color: '#D97706' },
  ACTIVE: { bg: '#DCFCE7', color: '#16A34A' },
  FINISHED: { bg: '#F1F5F9', color: '#475569' },
};

function projectStatusCfg(status: string) {
  const cfg: Record<string, { bg: string; color: string }> = {
    AVAILABLE: { bg: '#F1F5F9', color: '#475569' },
    ASSIGNED: { bg: '#DBEAFE', color: '#2563EB' },
    IN_DEVELOPMENT: { bg: '#FEF3C7', color: '#D97706' },
    PRESENTED: { bg: '#DBEAFE', color: '#2563EB' },
    FINISHED: { bg: '#DCFCE7', color: '#16A34A' },
    REJECTED: { bg: '#FEE2E2', color: '#DC2626' },
  };
  return cfg[status] || { bg: '#F1F5F9', color: '#475569' };
}

export default function TeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ADMIN');
  const isMentor = user?.roles?.includes('MENTOR');
  const canManage = isAdmin || isMentor;

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Data for management
  const [allParticipants, setAllParticipants] = useState<EditionParticipant[]>([]);
  const [allMentors, setAllMentors] = useState<EditionMentor[]>([]);
  const [allProjects, setAllProjects] = useState<Project[]>([]);

  const [participantLoading, setParticipantLoading] = useState<Record<string, boolean>>({});

  // Edition phase
  const [editionStatus, setEditionStatus] = useState<EditionStatus | null>(null);

  const canModifyMembers = useMemo(() => {
    if (!isAdmin) return false;
    if (team?.status === 'FINISHED') return false;
    if (editionStatus && ['CLOSING', 'FINISHED', 'ARCHIVED'].includes(editionStatus)) return false;
    return true;
  }, [isAdmin, team?.status, editionStatus]);

  // Project assignment
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignProjectId, setAssignProjectId] = useState('');

  // Members management
  const [addPartOpen, setAddPartOpen] = useState(false);
  const [addMentorOpen, setAddMentorOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTeam(id)
      .then(async data => {
        setTeam(data);
        const editionId = data.editionId;
        if (editionId) {
          const [parts, ments, projs, editionData] = await Promise.all([
            getParticipants(editionId, isMentor ? user?.organizationId ?? undefined : undefined).catch(() => []),
            getMentors(editionId).catch(() => []),
            getProjects(editionId).catch(() => []),
            getEdition(editionId).catch(() => null),
          ]);
          setAllParticipants(parts);
          setAllMentors(ments);
          setAllProjects(projs);
          if (editionData) setEditionStatus(editionData.status);
        }
      })
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, [id]);

  const refreshTeam = async () => {
    if (!id) return;
    const data = await getTeam(id);
    setTeam(data);
    return data;
  };

  const handleToggleParticipantStatus = async (participationId: string, newStatus: ParticipantStatus) => {
    setParticipantLoading(prev => ({ ...prev, [participationId]: true }));
    try {
      await updateParticipantStatus(participationId, newStatus);
      await refreshTeam();
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setParticipantLoading(prev => ({ ...prev, [participationId]: false }));
    }
  };

  // ─── Handlers ───

  const handleAssignProject = async () => {
    if (!assignProjectId || !id) return;
    try {
      await assignProjectToTeam(assignProjectId, id);
      setAssignOpen(false);
      setAssignProjectId('');
      const [data, projs] = await Promise.all([
        refreshTeam(),
        getProjects(team?.editionId).catch(() => []),
      ]);
      if (data) setTeam(data);
      setAllProjects(projs);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleAddParticipant = async (participantId: string) => {
    if (!id) return;
    try {
      await assignParticipant({ teamId: id, participantId });
      await refreshTeam();
      setAddPartOpen(false);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleAddMentor = async (mentorId: string) => {
    if (!id) return;
    try {
      await assignMentor({ teamId: id, mentorId });
      await refreshTeam();
      setAddMentorOpen(false);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    if (!id) return;
    try {
      await removeParticipant({ teamId: id, participantId });
      await refreshTeam();
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleRemoveMentor = async (mentorId: string) => {
    if (!id) return;
    try {
      await removeMentor({ teamId: id, mentorId });
      await refreshTeam();
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const unassignedParticipants = useMemo(() => {
    const assignedIds = new Set(team?.participants?.map((p: any) => p.participant.id) ?? []);
    return allParticipants.filter(p => !assignedIds.has(p.id) && p.status === 'APPROVED');
  }, [team, allParticipants]);

  const unassignedMentors = useMemo(() => {
    const assignedIds = new Set(team?.mentors?.map((m: any) => m.mentor.id) ?? []);
    return allMentors.filter(m => !assignedIds.has(m.id));
  }, [team, allMentors]);

  const availableProjects = useMemo(() => {
    return allProjects.filter(p => !p.team || p.team.id === id);
  }, [allProjects, id]);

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
  const mentores = team.mentors ?? [];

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
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                  <Typography variant="body1">{team.project.title}</Typography>
                  <Chip
                    label={PROJECT_STATUS_LABELS[team.project.status as ProjectStatus] || team.project.status}
                    size="small"
                    sx={{ bgcolor: projectStatusCfg(team.project.status).bg, color: projectStatusCfg(team.project.status).color, fontWeight: 600 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Button size="small" variant="outlined" color="secondary" onClick={() => navigate(`/proyectos/${team.project!.id}`)}>
                    Ver proyecto
                  </Button>
                  {canManage && (
                    <Tooltip title={editionStatus !== 'TEAM_FORMING' ? 'Solo se pueden asignar proyectos durante la fase de armado de equipos' : ''} arrow>
                      <span>
                        <Button size="small" variant="outlined" onClick={() => { setAssignOpen(true); setAssignProjectId(''); }} disabled={editionStatus !== 'TEAM_FORMING'}>
                          Cambiar proyecto
                        </Button>
                      </span>
                    </Tooltip>
                  )}
                </Box>
              </Box>
            ) : (
              <Box>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>Sin proyecto asignado</Typography>
                {canManage && (
                  <Tooltip title={editionStatus !== 'TEAM_FORMING' ? 'Solo se pueden asignar proyectos durante la fase de armado de equipos' : ''} arrow>
                    <span>
                      <Button size="small" variant="outlined" onClick={() => { setAssignOpen(true); setAssignProjectId(''); }} disabled={editionStatus !== 'TEAM_FORMING'}>
                        Asignar proyecto
                      </Button>
                    </span>
                  </Tooltip>
                )}
              </Box>
            )}
          </Box>

          <Divider />

          {/* Mentors */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
              {mentores.length === 1 ? 'Mentor' : 'Mentores'} ({mentores.length})
            </Typography>
            {mentores.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Sin mentores asignados</Typography>
            ) : (
              <Stack spacing={1} sx={{ mb: 1 }}>
                {mentores.map(tm => {
                  const m = tm.mentor;
                  return (
                    <Box key={tm.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'primary.main' }}>
                        {m.user.firstName.charAt(0)}{m.user.lastName.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {m.user.firstName} {m.user.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {m.user.email}{m.organization ? ` · ${m.organization.name}` : ''}
                        </Typography>
                      </Box>
                      {canModifyMembers && (
                        <IconButton size="small" color="error" onClick={() => handleRemoveMentor(m.id)} title="Quitar mentor">
                          <Close fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            )}
            {canModifyMembers && (
              <Button size="small" startIcon={<PersonAdd />} onClick={() => setAddMentorOpen(true)}>
                + Mentor
              </Button>
            )}
          </Box>

          <Divider />

          {/* Participants */}
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
              Participantes ({members.length})
            </Typography>
              {members.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Sin participantes</Typography>
            ) : (
              <Stack spacing={1} sx={{ mb: 1 }}>
                {members.map(tp => {
                  const p = tp.participant;
                  const ps = p.status as ParticipantStatus;
                  const colorCfg = PARTICIPANT_STATUS_COLORS[ps] ?? { bg: '#F1F5F9', color: '#475569' };
                  const loading = participantLoading[p.id];
                  return (
                    <Box key={tp.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: 'grey.400' }}>
                        {p.user.firstName.charAt(0)}{p.user.lastName.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {p.user.firstName} {p.user.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {p.user.email}{p.organization ? ` · ${p.organization.name}` : ''}
                        </Typography>
                      </Box>
                      <Chip
                        label={PARTICIPANT_STATUS_LABELS[ps] ?? ps}
                        size="small"
                        sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 600, fontSize: 11 }}
                      />
                      {canModifyMembers && (
                        <IconButton size="small" color="error" onClick={() => handleRemoveParticipant(p.id)} title="Quitar participante">
                          <Close fontSize="small" />
                        </IconButton>
                      )}
                      {isMentor && (ps === 'ACTIVE' || ps === 'ASSIGNED' || ps === 'APPROVED') && (
                        <Tooltip title="Dar de baja al participante">
                          <span>
                            <Button size="small" variant="outlined" color="warning" startIcon={<Block />}
                              disabled={loading} onClick={() => handleToggleParticipantStatus(p.id, 'INACTIVE')}
                              sx={{ minWidth: 0, py: 0.3 }}>
                              Dar de baja
                            </Button>
                          </span>
                        </Tooltip>
                      )}
                      {isMentor && ps === 'INACTIVE' && (
                        <Tooltip title="Reactivar participante">
                          <span>
                            <Button size="small" variant="outlined" color="primary" startIcon={<RestartAlt />}
                              disabled={loading} onClick={() => handleToggleParticipantStatus(p.id, 'ACTIVE')}
                              sx={{ minWidth: 0, py: 0.3 }}>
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
              </Stack>
            )}
            {canModifyMembers && (
              <Button size="small" startIcon={<PersonAdd />} onClick={() => setAddPartOpen(true)}>
                + Participante
              </Button>
            )}
          </Box>
        </Stack>
      </Paper>

      {/* ─── Assign Project Dialog ─── */}
      <Dialog open={assignOpen} onClose={() => setAssignOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Asignar proyecto</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Proyecto</InputLabel>
            <Select value={assignProjectId} label="Proyecto" onChange={e => setAssignProjectId(e.target.value)}>
              {availableProjects.map(p => (
                <MenuItem key={p.id} value={p.id}>{p.title} {p.team ? `(asignado a ${p.team.name})` : ''}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleAssignProject} disabled={!assignProjectId}>Asignar</Button>
        </DialogActions>
      </Dialog>

      {/* ─── Add Participant Dialog ─── */}
      <Dialog open={addPartOpen} onClose={() => setAddPartOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar participante</DialogTitle>
        <DialogContent>
          {unassignedParticipants.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 2 }}>No hay participantes disponibles</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedParticipants.map(p => (
                <Button
                  key={p.id}
                  variant="outlined"
                  fullWidth
                  onClick={() => handleAddParticipant(p.id)}
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                >
                  {p.user?.firstName} {p.user?.lastName} — {p.user?.email} ({PARTICIPANT_STATUS_LABELS[p.status]})
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddPartOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* ─── Add Mentor Dialog ─── */}
      <Dialog open={addMentorOpen} onClose={() => setAddMentorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar mentor</DialogTitle>
        <DialogContent>
          {unassignedMentors.length === 0 ? (
            <Typography color="text.secondary" sx={{ py: 2 }}>No hay mentores disponibles</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedMentors.map(m => (
                <Button
                  key={m.id}
                  variant="outlined"
                  fullWidth
                  onClick={() => handleAddMentor(m.id)}
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                >
                  {m.user?.firstName} {m.user?.lastName} — {m.user?.email}
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddMentorOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>
      <TeamForum teamId={id!} />
    </Box>
  );
}
