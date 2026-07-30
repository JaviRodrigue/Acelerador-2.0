import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Tooltip,
} from '@mui/material';
import { Add, CheckCircle, Cancel, Delete } from '@mui/icons-material';
import type { EditionMentor, EnrollMentorDto } from '../types/mentor';
import type { Edition } from '../types/edition';
import type { Organization } from '../types/organization';
import { getMentors, enrollMentor, updateMentorStatus, deleteMentor } from '../api/mentors.service';
import { getEditions } from '../api/editions.service';
import { getAllOrganizations } from '../api/organizations.service';
import { getApiError } from '../api/auth.service';
import { useAuth } from '../hooks/useAuth';

const MENTOR_STATUS_CFG: Record<string, { label: string; bg: string; color: string }> = {
  REGISTERED:         { label: 'Registrado',           bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { label: 'Pend. validación',     bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { label: 'Aprobado',             bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { label: 'Rechazado',            bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { label: 'Asignado',             bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:             { label: 'Activo',               bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:           { label: 'Finalizado',           bg: '#F1F5F9', color: '#475569' },
};

const EMPTY_FORM = { firstName: '', lastName: '', email: '', organizationId: '', editionId: '' };

export default function MentoresPage() {
  const { user } = useAuth();
  const isCompanyManager = user?.roles?.includes('COMPANY_MANAGER') ?? false;
  const orgId = user?.organizationId ?? undefined;

  const [mentors, setMentors] = useState<EditionMentor[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EditionMentor | null>(null);

  const loadData = async () => {
    try {
      setError('');
      const [m, e, o] = await Promise.all([
        getMentors(undefined, isCompanyManager ? orgId : undefined),
        getEditions(),
        getAllOrganizations(),
      ]);
      setMentors(m);
      setEditions(e);
      setOrgs(o);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const editionMap = new Map(editions.map(e => [e.id, e.name]));

  const handleCreate = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.editionId) return;
    setSubmitting(true);
    try {
      const dto: EnrollMentorDto = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        organizationId: form.organizationId || form.editionId,
        editionId: form.editionId,
        password: '12345678',
      };
      await enrollMentor(dto);
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: string) => {
    setLoadingAction(true);
    try {
      await updateMentorStatus(id, 'APPROVED');
      await loadData();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoadingAction(false);
    }
  };

  const handleReject = async (id: string) => {
    setLoadingAction(true);
    try {
      await updateMentorStatus(id, 'REJECTED');
      await loadData();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoadingAction(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMentor(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>
          {isCompanyManager ? 'Mentores de mi organización' : 'Mentores'}
        </Typography>
        {!isCompanyManager && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => { setForm(EMPTY_FORM); setDialogOpen(true); }}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Registrar mentor
          </Button>
        )}
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {mentors.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No hay mentores registrados
        </Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Organización</TableCell>
                <TableCell>Edición</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mentors.map(m => (
                <TableRow key={m.id}>
                  <TableCell>{m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}</TableCell>
                  <TableCell>{m.user?.email ?? '—'}</TableCell>
                  <TableCell>{m.organization?.name ?? '—'}</TableCell>
                  <TableCell>{editionMap.get(m.editionId) ?? m.editionId.slice(0, 8)}</TableCell>
                  <TableCell>
                    <Chip
                      label={MENTOR_STATUS_CFG[m.status]?.label ?? m.status}
                      size="small"
                      sx={{ bgcolor: MENTOR_STATUS_CFG[m.status]?.bg ?? '#F1F5F9', color: MENTOR_STATUS_CFG[m.status]?.color ?? '#475569', fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>
                    {isCompanyManager ? (
                      <>
                        {(m.status === 'REGISTERED' || m.status === 'REJECTED') && (
                          <Tooltip title="Aprobar">
                            <IconButton size="small" onClick={() => handleApprove(m.id)} disabled={loadingAction} sx={{ color: '#16A34A' }}>
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {m.status === 'REGISTERED' && (
                          <Tooltip title="Rechazar">
                            <IconButton size="small" onClick={() => handleReject(m.id)} disabled={loadingAction} sx={{ color: '#DC2626' }}>
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    ) : (
                      <>
                        {(m.status === 'REGISTERED' || m.status === 'REJECTED') && (
                          <Tooltip title="Aprobar">
                            <IconButton size="small" onClick={() => handleApprove(m.id)} disabled={loadingAction} sx={{ color: '#16A34A' }}>
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {m.status === 'REGISTERED' && (
                          <Tooltip title="Rechazar">
                            <IconButton size="small" onClick={() => handleReject(m.id)} disabled={loadingAction} sx={{ color: '#DC2626' }}>
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <IconButton size="small" onClick={() => setDeleteTarget(m)}><Delete fontSize="small" /></IconButton>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Register mentor */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar nuevo mentor</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Nombre" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} fullWidth required />
            <TextField label="Apellido" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} fullWidth required />
            <TextField label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} fullWidth required />
            <FormControl fullWidth>
              <InputLabel>Organización</InputLabel>
              <Select value={form.organizationId} label="Organización" onChange={e => setForm(f => ({ ...f, organizationId: e.target.value }))}>
                {orgs.map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Edición</InputLabel>
              <Select value={form.editionId} label="Edición" onChange={e => setForm(f => ({ ...f, editionId: e.target.value }))}>
                {editions.map(e => (
                  <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="text.secondary">
              Contraseña temporal: <strong>12345678</strong>
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !form.firstName || !form.lastName || !form.email || !form.editionId}>
            {submitting ? 'Registrando...' : 'Registrar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar mentor</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar a <strong>{deleteTarget?.user ? `${deleteTarget.user.firstName} ${deleteTarget.user.lastName}` : 'este mentor'}</strong> de la edición?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
