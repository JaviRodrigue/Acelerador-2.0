import { useState, useMemo } from 'react';
import {
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Alert,
  CircularProgress,
} from '@mui/material';
import { Add, Edit, Delete, Group } from '@mui/icons-material';
import type { Team, TeamDetail, TeamStatus, CreateTeamDto, UpdateTeamDto } from '../../../types/team';
import type { EditionParticipant } from '../../../types/participant';
import type { EditionMentor } from '../../../types/mentor';
import { TEAM_STATUS_LABELS } from '../../../types/team';

const TEAM_STATUS_CFG: Record<TeamStatus, { label: string; bg: string; color: string }> = {
  FORMING:     { label: 'Formándose',   bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:      { label: 'Activo',       bg: '#DCFCE7', color: '#16A34A' },
  WITH_ALERTS: { label: 'Con alertas',  bg: '#FEE2E2', color: '#DC2626' },
  FINISHED:    { label: 'Finalizado',   bg: '#F1F5F9', color: '#475569' },
};

const TEAM_ALLOWED_TRANSITIONS: Record<TeamStatus, TeamStatus[]> = {
  FORMING:     ['ACTIVE'],
  ACTIVE:      ['WITH_ALERTS', 'FINISHED'],
  WITH_ALERTS: ['ACTIVE', 'FINISHED'],
  FINISHED:    [],
};

interface TeamsTabProps {
  editionId: string;
  teams: Team[];
  participants: EditionParticipant[];
  mentors: EditionMentor[];
  canManage: boolean;
  canAssignParticipants: boolean;
  canAssignMentors: boolean;
  onCreateTeam: (dto: CreateTeamDto) => Promise<void>;
  onUpdateTeam: (id: string, dto: UpdateTeamDto) => Promise<void>;
  onDeleteTeam: (id: string) => Promise<void>;
  onAssignParticipant: (teamId: string, participantId: string) => Promise<void>;
  onRemoveParticipant: (teamId: string, participantId: string) => Promise<void>;
  onAssignMentor: (teamId: string, mentorId: string) => Promise<void>;
  onRemoveMentor: (teamId: string, mentorId: string) => Promise<void>;
  onGetTeamDetail: (teamId: string) => Promise<TeamDetail>;
}

export default function TeamsTab({
  editionId,
  teams,
  participants,
  mentors,
  canManage,
  canAssignParticipants,
  canAssignMentors,
  onCreateTeam,
  onUpdateTeam,
  onDeleteTeam,
  onAssignParticipant,
  onRemoveParticipant,
  onAssignMentor,
  onRemoveMentor,
  onGetTeamDetail,
}: TeamsTabProps) {
  const [dialogOpen, setDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [form, setForm] = useState({ name: '' });
  const [teamStatus, setTeamStatus] = useState<TeamStatus>('FORMING');
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Team | null>(null);

  // Team members dialog
  const [membersTeam, setMembersTeam] = useState<Team | null>(null);
  const [teamDetail, setTeamDetail] = useState<TeamDetail | null>(null);
  const [teamDetailLoading, setTeamDetailLoading] = useState(false);

  // Add members sub-dialogs
  const [addParticipantOpen, setAddParticipantOpen] = useState(false);
  const [addMentorOpen, setAddMentorOpen] = useState(false);

  const openCreate = () => {
    setForm({ name: '' });
    setDialogOpen('create');
  };

  const openEdit = (t: Team) => {
    setEditingTeam(t);
    setForm({ name: t.name });
    setTeamStatus(t.status);
    setDialogOpen('edit');
  };

  const handleSubmitTeam = async () => {
    if (!form.name) return;
    setSubmitting(true);
    try {
      if (dialogOpen === 'create') {
        await onCreateTeam({ name: form.name, editionId });
      } else if (dialogOpen === 'edit' && editingTeam) {
        await onUpdateTeam(editingTeam.id, { name: form.name, status: teamStatus });
      }
      setDialogOpen(null);
      setEditingTeam(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!deleteTarget) return;
    try {
      await onDeleteTeam(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      // handled
    }
  };

  const openMembersDialog = async (t: Team) => {
    setMembersTeam(t);
    setTeamDetailLoading(true);
    try {
      const detail = await onGetTeamDetail(t.id);
      setTeamDetail(detail);
    } catch (e) {
      // handled
    } finally {
      setTeamDetailLoading(false);
    }
  };

  const handleAddParticipant = async (participantId: string) => {
    if (!membersTeam) return;
    try {
      await onAssignParticipant(membersTeam.id, participantId);
      const detail = await onGetTeamDetail(membersTeam.id);
      setTeamDetail(detail);
      setAddParticipantOpen(false);
    } catch (e) {
      // handled
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    if (!membersTeam) return;
    try {
      await onRemoveParticipant(membersTeam.id, participantId);
      const detail = await onGetTeamDetail(membersTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      // handled
    }
  };

  const handleAddMentor = async (mentorId: string) => {
    if (!membersTeam) return;
    try {
      await onAssignMentor(membersTeam.id, mentorId);
      const detail = await onGetTeamDetail(membersTeam.id);
      setTeamDetail(detail);
      setAddMentorOpen(false);
    } catch (e) {
      // handled
    }
  };

  const handleRemoveMentor = async (mentorId: string) => {
    if (!membersTeam) return;
    try {
      await onRemoveMentor(membersTeam.id, mentorId);
      const detail = await onGetTeamDetail(membersTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      // handled
    }
  };

  // Participants available for assignment
  const unassignedParticipants = useMemo(() => {
    if (!teamDetail) return [];
    const assignedIds = new Set(
      teamDetail.participants?.map((tp: any) => tp.participant?.id ?? tp.participantId) ?? []
    );
    return participants.filter(
      p => !assignedIds.has(p.id) && p.status === 'APPROVED'
    );
  }, [teamDetail, participants]);

  // Mentors available for assignment
  const unassignedMentors = useMemo(() => {
    if (!teamDetail) return [];
    const assignedIds = new Set(
      teamDetail.mentors?.map((tm: any) => tm.mentor?.id ?? tm.mentorId) ?? []
    );
    return mentors.filter(
      m => !assignedIds.has(m.id) && (m.status === 'APPROVED' || m.status === 'ASSIGNED' || m.status === 'ACTIVE')
    );
  }, [teamDetail, mentors]);

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Equipos de la Edición
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Armado manual de equipos, asignación de participantes aprobados, mentores y proyectos.
          </Typography>
        </Box>
        {canManage && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreate}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Crear Equipo
          </Button>
        )}
      </Box>

      {teams.length === 0 ? (
        <Alert severity="info">
          No hay equipos conformados aún para esta edición.
        </Alert>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Participantes</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Mentores</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Proyecto</TableCell>
                {(canManage || canAssignParticipants || canAssignMentors) && (
                  <TableCell sx={{ fontWeight: 700 }}>Acciones</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {teams.map(t => {
                const cfg = TEAM_STATUS_CFG[t.status] ?? TEAM_STATUS_CFG.FORMING;
                return (
                  <TableRow key={t.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{t.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={TEAM_STATUS_LABELS[t.status] ?? t.status}
                        size="small"
                        sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>{t.participantCount ?? '-'}</TableCell>
                    <TableCell>{t.mentorCount ?? '-'}</TableCell>
                    <TableCell>{t.project?.title ?? '—'}</TableCell>
                    {(canManage || canAssignParticipants || canAssignMentors) && (
                      <TableCell>
                        {(canAssignParticipants || canAssignMentors) && (
                          <IconButton size="small" onClick={() => openMembersDialog(t)} title="Gestionar Miembros">
                            <Group fontSize="small" />
                          </IconButton>
                        )}
                        {canManage && (
                          <>
                            <IconButton size="small" onClick={() => openEdit(t)} title="Editar">
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(t)} title="Eliminar">
                              <Delete fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialogo Crear/Editar Equipo */}
      <Dialog open={dialogOpen !== null} onClose={() => setDialogOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{dialogOpen === 'create' ? 'Crear Equipo' : 'Editar Equipo'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre del Equipo"
              fullWidth
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            {dialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={teamStatus}
                  label="Estado"
                  onChange={e => setTeamStatus(e.target.value as TeamStatus)}
                >
                  {(editingTeam ? TEAM_ALLOWED_TRANSITIONS[editingTeam.status] ?? [] : Object.keys(TEAM_STATUS_CFG) as TeamStatus[]).map(key => (
                    <MenuItem key={key} value={key}>{TEAM_STATUS_CFG[key].label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitTeam} disabled={submitting || !form.name}>
            {submitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Miembros del Equipo */}
      <Dialog
        open={!!membersTeam}
        onClose={() => { setMembersTeam(null); setTeamDetail(null); }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {membersTeam?.name} — Miembros del Equipo
        </DialogTitle>
        <DialogContent>
          {teamDetailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : teamDetail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
              {/* Participantes asignados */}
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Participantes
                  </Typography>
                  {canAssignParticipants && (
                    <Button size="small" onClick={() => setAddParticipantOpen(true)}>
                      Agregar
                    </Button>
                  )}
                </Box>
                {(!teamDetail.participants || teamDetail.participants.length === 0) ? (
                  <Typography variant="body2" color="text.secondary">Sin participantes asignados</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        {canAssignParticipants && <TableCell>Acción</TableCell>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {teamDetail.participants?.map((tp: any) => {
                        const p = tp.participant ?? tp;
                        return (
                          <TableRow key={tp.id}>
                            <TableCell>{p.user?.firstName} {p.user?.lastName}</TableCell>
                            <TableCell>{p.user?.email}</TableCell>
                            {canAssignParticipants && (
                              <TableCell>
                                <Button
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveParticipant(p.id)}
                                >
                                  Quitar
                                </Button>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </Box>

              {/* Mentores asignados */}
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Mentores
                  </Typography>
                  {canAssignMentors && (
                    <Button size="small" onClick={() => setAddMentorOpen(true)}>
                      Agregar
                    </Button>
                  )}
                </Box>
                {(!teamDetail.mentors || teamDetail.mentors.length === 0) ? (
                  <Typography variant="body2" color="text.secondary">Sin mentores asignados</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        {canAssignMentors && <TableCell>Acción</TableCell>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {teamDetail.mentors?.map((tm: any) => {
                        const m = tm.mentor ?? tm;
                        return (
                          <TableRow key={tm.id}>
                            <TableCell>{m.user?.firstName} {m.user?.lastName}</TableCell>
                            <TableCell>{m.user?.email}</TableCell>
                            {canAssignMentors && (
                              <TableCell>
                                <Button
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemoveMentor(m.id)}
                                >
                                  Quitar
                                </Button>
                              </TableCell>
                            )}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </Box>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setMembersTeam(null); setTeamDetail(null); }}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Sub-dialogo Agregar Participante al Equipo */}
      <Dialog open={addParticipantOpen} onClose={() => setAddParticipantOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Participante al Equipo</DialogTitle>
        <DialogContent>
          {unassignedParticipants.length === 0 ? (
            <Typography color="text.secondary" sx={{ pt: 2 }}>
              No hay participantes aprobados disponibles para asignar.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedParticipants.map(p => (
                <Button
                  key={p.id}
                  variant="outlined"
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                  onClick={() => handleAddParticipant(p.id)}
                >
                  {p.user ? `${p.user.firstName} ${p.user.lastName} (${p.user.email})` : p.id}
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddParticipantOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* Sub-dialogo Agregar Mentor al Equipo */}
      <Dialog open={addMentorOpen} onClose={() => setAddMentorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Mentor al Equipo</DialogTitle>
        <DialogContent>
          {unassignedMentors.length === 0 ? (
            <Typography color="text.secondary" sx={{ pt: 2 }}>
              No hay mentores disponibles para asignar.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedMentors.map(m => (
                <Button
                  key={m.id}
                  variant="outlined"
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                  onClick={() => handleAddMentor(m.id)}
                >
                  {m.user ? `${m.user.firstName} ${m.user.lastName} (${m.user.email})` : m.id}
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddMentorOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Eliminar */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar Equipo</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar el equipo <strong>{deleteTarget?.name}</strong>? Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteTeam}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
