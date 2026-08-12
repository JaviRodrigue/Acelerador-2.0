import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, FormControl, InputLabel, Select, MenuItem, Alert,
} from '@mui/material';
import { CheckCircle, Cancel, Delete, PersonAdd } from '@mui/icons-material';
import type { EditionMentor, UpdateMentorDto } from '../../../types/mentor';
import { MENTOR_STATUS_LABELS } from '../../../types/mentor';
import type { UserProfile } from '../../../types/user';
import type { Organization } from '../../../types/organization';
import PastUsersDialog from '../PastUsersDialog';
import { getPastApprovedMentors, bulkAddPastMentors } from '../../../api/mentors.service';

const MENTOR_STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  REGISTERED:         { bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:             { bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:           { bg: '#F1F5F9', color: '#475569' },
};

interface MentorsTabProps {
  editionId: string;
  mentors: EditionMentor[];
  users: UserProfile[];
  orgs: Organization[];
  canManage: boolean;
  canValidate: boolean;
  isConvocatoria?: boolean;
  onAddMentor: (userId: string, organizationId: string) => Promise<void>;
  onUpdateMentor: (id: string, dto: UpdateMentorDto) => Promise<void>;
  onDeleteMentor: (id: string) => Promise<void>;
}

export default function MentorsTab({
  editionId,
  mentors,
  users,
  orgs,
  canManage,
  canValidate,
  isConvocatoria,
  onAddMentor,
  onUpdateMentor,
  onDeleteMentor,
}: MentorsTabProps) {
  const navigate = useNavigate();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [pastMentorsDialogOpen, setPastMentorsDialogOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EditionMentor | null>(null);

  // Users with COMPANY_MANAGER role not already in this edition
  const availableUsers = useMemo(() => {
    const mentorUserIds = new Set(mentors.map(m => m.userId));
    return users.filter(
      u => !mentorUserIds.has(u.id) && u.roles?.some(r => r.role?.name === 'COMPANY_MANAGER')
    );
  }, [users, mentors]);

  const handleAddMentor = async () => {
    if (!selectedUserId) return;
    setSubmitting(true);
    try {
      await onAddMentor(selectedUserId, selectedOrgId);
      setAddDialogOpen(false);
      setSelectedUserId('');
      setSelectedOrgId('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddPastMentors = async (userIds: string[]) => {
    try {
      await bulkAddPastMentors(editionId, userIds);
      window.location.reload(); 
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await onDeleteMentor(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      // handled
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Mentores (Convocados por Empresas)
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registro y validación de mentores que guiarán a los equipos.
          </Typography>
        </Box>
        {canManage && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="outlined" onClick={() => setPastMentorsDialogOpen(true)}>
              Agregar de ediciones previas
            </Button>
            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() => {
                if (isConvocatoria) {
                  navigate('/usuarios?action=create&role=MENTOR');
                } else {
                  setSelectedUserId('');
                  setSelectedOrgId('');
                  setAddDialogOpen(true);
                }
              }}
              sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
            >
              Agregar Mentor
            </Button>
          </Box>
        )}
      </Box>

      {mentors.length === 0 ? (
        <Alert severity="info">
          No hay mentores registrados en esta edición.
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
                {(canManage || canValidate) && <TableCell sx={{ fontWeight: 700 }}>Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {mentors.map(m => {
                const colorCfg = MENTOR_STATUS_COLORS[m.status] ?? { bg: '#F1F5F9', color: '#475569' };
                return (
                  <TableRow key={m.id}>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}
                    </TableCell>
                    <TableCell>{m.user?.email ?? '—'}</TableCell>
                    <TableCell>{m.organization?.name ?? '—'}</TableCell>
                    <TableCell>
                      <Chip
                        label={MENTOR_STATUS_LABELS[m.status] ?? m.status}
                        size="small"
                        sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 600 }}
                      />
                    </TableCell>
                    {(canManage || canValidate) && (
                      <TableCell>
                        {(canManage || canValidate) && (m.status === 'REGISTERED' || m.status === 'REJECTED') && (
                          <IconButton
                            size="small"
                            onClick={() => onUpdateMentor(m.id, { status: 'APPROVED' })}
                            title="Aprobar"
                            sx={{ color: '#16A34A' }}
                          >
                            <CheckCircle fontSize="small" />
                          </IconButton>
                        )}
                        {canManage && m.status === 'REGISTERED' && (
                          <IconButton
                            size="small"
                            onClick={() => onUpdateMentor(m.id, { status: 'REJECTED' })}
                            title="Rechazar"
                            sx={{ color: '#DC2626' }}
                          >
                            <Cancel fontSize="small" />
                          </IconButton>
                        )}
                        {canManage && (
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(m)}>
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

      {/* Dialogo Agregar Mentor */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar Mentor</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Usuario (Referente Empresa)</InputLabel>
              <Select
                value={selectedUserId}
                label="Usuario (Referente Empresa)"
                onChange={e => setSelectedUserId(e.target.value)}
              >
                {availableUsers.length === 0 && (
                  <MenuItem disabled value="">
                    No hay usuarios de empresa disponibles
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
                {orgs.filter(o => o.type === 'COMPANY').map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleAddMentor} disabled={submitting || !selectedUserId}>
            {submitting ? 'Agregando...' : 'Agregar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar Mentor</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Eliminar a <strong>{deleteTarget?.user ? `${deleteTarget.user.firstName} ${deleteTarget.user.lastName}` : 'este mentor'}</strong> de la edición?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      <PastUsersDialog
        open={pastMentorsDialogOpen}
        onClose={() => setPastMentorsDialogOpen(false)}
        title="Agregar Mentores Aprobados Previos"
        fetchUsers={() => getPastApprovedMentors(editionId)}
        onAdd={handleAddPastMentors}
      />
    </Paper>
  );
}
