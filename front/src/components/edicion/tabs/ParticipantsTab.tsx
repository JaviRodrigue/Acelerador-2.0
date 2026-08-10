import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, FormControl, InputLabel, Select, MenuItem, Alert,
} from '@mui/material';
import { Edit, Delete, PersonAdd } from '@mui/icons-material';
import type { EditionParticipant, ParticipantStatus, CreateParticipantDto, UpdateParticipantDto } from '../../../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../../../types/participant';
import type { UserProfile } from '../../../types/user';
import type { Organization } from '../../../types/organization';
import PastUsersDialog from '../PastUsersDialog';
import { getPastApprovedUsers, bulkAddPastUsers } from '../../../api/participants.service';

interface ParticipantsTabProps {
  editionId: string;
  participants: EditionParticipant[];
  users: UserProfile[];
  orgs: Organization[];
  canManage: boolean;
  canValidate: boolean;
  isConvocatoria?: boolean;
  onCreateParticipant: (dto: CreateParticipantDto) => Promise<void>;
  onUpdateParticipant: (id: string, dto: UpdateParticipantDto) => Promise<void>;
  onDeleteParticipant: (id: string) => Promise<void>;
}

export default function ParticipantsTab({
  editionId,
  participants,
  users,
  orgs,
  canManage,
  canValidate,
  isConvocatoria,
  onCreateParticipant,
  onUpdateParticipant,
  onDeleteParticipant,
}: ParticipantsTabProps) {
  const navigate = useNavigate();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [pastUsersDialogOpen, setPastUsersDialogOpen] = useState(false);

  const [editTarget, setEditTarget] = useState<EditionParticipant | null>(null);
  const [editStatus, setEditStatus] = useState<ParticipantStatus>('REGISTERED');

  const [deleteTarget, setDeleteTarget] = useState<EditionParticipant | null>(null);

  // Only show NGO_MANAGER users not already in this edition
  const availableUsers = useMemo(() => {
    const participantIds = new Set(participants.map(p => p.userId));
    return users.filter(
      u => !participantIds.has(u.id) && u.roles?.some(r => r.role?.name === 'NGO_MANAGER')
    );
  }, [users, participants]);

  const handleAddParticipant = async () => {
    if (!selectedUserId) return;
    setSubmitting(true);
    try {
      await onCreateParticipant({
        editionId,
        userId: selectedUserId,
        organizationId: selectedOrgId,
      });
      setAddDialogOpen(false);
      setSelectedUserId('');
      setSelectedOrgId('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddPastUsers = async (userIds: string[]) => {
    try {
      // Usar la API de participantes para agregar en lote
      await bulkAddPastUsers(editionId, userIds);
      // Recargar la lista (simulado con onCreateParticipant sin dto, o podemos requerir refresh del padre, pero no pasamos onReload)
      // Como esto es en bulk, probablemente la manera mas fácil es refrescar la pagina entera o mandar evento
      window.location.reload(); 
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditStatus = async () => {
    if (!editTarget) return;
    try {
      await onUpdateParticipant(editTarget.id, { status: editStatus });
      setEditTarget(null);
    } catch (e) {
      // handled
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await onDeleteParticipant(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      // handled
    }
  };

  const availableStatuses: ParticipantStatus[] = [
    'REGISTERED',
    'PENDING_VALIDATION',
    'APPROVED',
    'REJECTED',
    'ASSIGNED',
    'ACTIVE',
    'INACTIVE',
    'FINISHED',
  ];

  const hasActions = canManage || (!isConvocatoria && canValidate);

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Participantes (Alumnos convocados por ONGs)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registro y validación de postulantes para la edición.
          </Typography>
        </Box>
        {canManage && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setPastUsersDialogOpen(true)}>
              Agregar de ediciones previas
            </Button>
            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() => {
                if (isConvocatoria) {
                  navigate('/usuarios?action=create&role=PARTICIPANT');
                } else {
                  setSelectedUserId('');
                  setSelectedOrgId('');
                  setAddDialogOpen(true);
                }
              }}
              sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
            >
              Agregar Participante
            </Button>
          </Box>
        )}
      </Box>

      {participants.length === 0 ? (
        <Alert severity="info">
          No hay participantes registrados en esta edición.
        </Alert>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Organización</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                {hasActions && <TableCell sx={{ fontWeight: 700 }}>Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {participants.map(p => {
                const colorCfg = PARTICIPANT_STATUS_COLORS[p.status] ?? { bg: '#F1F5F9', color: '#475569' };
                return (
                  <TableRow key={p.id}>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {p.user ? `${p.user.firstName} ${p.user.lastName}` : '—'}
                    </TableCell>
                    <TableCell>{p.user?.email ?? '—'}</TableCell>
                    <TableCell>{p.organization?.name ?? '—'}</TableCell>
                    <TableCell>
                      <Chip
                        label={PARTICIPANT_STATUS_LABELS[p.status] ?? p.status}
                        size="small"
                        sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 600 }}
                      />
                    </TableCell>
                    {hasActions && (
                      <TableCell>
                        {!isConvocatoria && (canManage || canValidate) && (
                          <IconButton
                            size="small"
                            onClick={() => { setEditTarget(p); setEditStatus(p.status); }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        )}
                        {canManage && (
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(p)}>
                            <Delete fontSize="small" />
                          </IconButton>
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

      {/* Dialogo Agregar Participante */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Participante</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Usuario (Referente ONG)</InputLabel>
              <Select
                value={selectedUserId}
                label="Usuario (Referente ONG)"
                onChange={e => setSelectedUserId(e.target.value)}
              >
                {availableUsers.length === 0 && (
                  <MenuItem disabled value="">
                    No hay usuarios ONG disponibles
                  </MenuItem>
                )}
                {availableUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.firstName} {u.lastName} ({u.email})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Organización (Opcional)</InputLabel>
              <Select
                value={selectedOrgId}
                label="Organización (Opcional)"
                onChange={e => setSelectedOrgId(e.target.value)}
              >
                <MenuItem value="">Sin organización</MenuItem>
                {orgs.filter(o => o.type === 'NGO').map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleAddParticipant} disabled={submitting || !selectedUserId}>
            {submitting ? 'Agregando...' : 'Agregar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Editar Estado */}
      <Dialog open={!!editTarget} onClose={() => setEditTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Cambiar Estado del Participante</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, pt: 1 }}>
            Cambiar estado de <strong>{editTarget?.user?.firstName} {editTarget?.user?.lastName}</strong>:
          </Typography>
          <FormControl fullWidth>
            <InputLabel>Estado</InputLabel>
            <Select
              value={editStatus}
              label="Estado"
              onChange={e => setEditStatus(e.target.value as ParticipantStatus)}
            >
              {availableStatuses.map(status => (
                <MenuItem key={status} value={status}>
                  {PARTICIPANT_STATUS_LABELS[status]}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTarget(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleEditStatus}>Guardar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar Participante</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Eliminar a <strong>{deleteTarget?.user ? `${deleteTarget.user.firstName} ${deleteTarget.user.lastName}` : 'este participante'}</strong> de la edición?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      <PastUsersDialog
        open={pastUsersDialogOpen}
        onClose={() => setPastUsersDialogOpen(false)}
        title="Agregar Participantes Aprobados Previos"
        fetchUsers={() => getPastApprovedUsers(editionId)}
        onAdd={handleAddPastUsers}
      />
    </Paper>
  );
}
