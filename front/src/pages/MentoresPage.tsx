import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Tooltip,
} from '@mui/material';
import { Add, CheckCircle, Cancel, Delete, ChevronLeft, ChevronRight } from '@mui/icons-material';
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
  const isAdmin = user?.roles?.includes('ADMIN') ?? false;
  const isCompanyManager = user?.roles?.includes('COMPANY_MANAGER') ?? false;
  const orgId = user?.organizationId ?? undefined;

  const [mentors, setMentors] = useState<EditionMentor[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState('');

  const LIMIT = 20;
  const [page, setPage] = useState(1);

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

  const total = mentors.length;
  const totalPages = Math.ceil(total / LIMIT) || 1;

  const paginatedMentors = useMemo(() => {
    return mentors.slice((page - 1) * LIMIT, (page - 1) * LIMIT + LIMIT);
  }, [mentors, page]);

  const editionMap = new Map(editions.map(e => [e.id, e.name]));

  const handleCreate = async () => {
    const targetOrgId = isCompanyManager ? (orgId || form.organizationId) : form.organizationId;
    if (!form.firstName || !form.lastName || !form.email || !form.editionId || !targetOrgId) return;
    setSubmitting(true);
    try {
      const dto: EnrollMentorDto = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        organizationId: targetOrgId,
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
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {
            const firstActive = editions.find(e => !['FINISHED', 'ARCHIVED'].includes(e.status))?.id ?? '';
            setForm({ ...EMPTY_FORM, organizationId: orgId ?? '', editionId: firstActive });
            setDialogOpen(true);
          }}
          sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
        >
          Inscribir mentor
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {mentors.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No hay mentores registrados
        </Typography>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #E2E8F0', py: 1.5, fontWeight: 600, color: '#64748B', fontSize: 12 } }}>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Organización</TableCell>
                  <TableCell>Edición</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedMentors.map(m => {
                  const canApprove = isAdmin && (m.status === 'REGISTERED' || m.status === 'PENDING_VALIDATION' || m.status === 'REJECTED');
                  const canReject = isAdmin && (m.status === 'REGISTERED' || m.status === 'PENDING_VALIDATION' || m.status === 'APPROVED');
                  const canWithdraw = isCompanyManager && (m.status === 'REGISTERED' || m.status === 'PENDING_VALIDATION');
                  return (
                    <TableRow key={m.id}>
                      <TableCell>{m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}</TableCell>
                      <TableCell>{m.user?.email ?? '—'}</TableCell>
                      <TableCell>{m.organization?.name ?? '—'}</TableCell>
                      <TableCell>{m.edition?.name ?? editionMap.get(m.editionId) ?? m.editionId.slice(0, 8)}</TableCell>
                      <TableCell>
                        <Chip
                          label={MENTOR_STATUS_CFG[m.status]?.label ?? m.status}
                          size="small"
                          sx={{ bgcolor: MENTOR_STATUS_CFG[m.status]?.bg ?? '#F1F5F9', color: MENTOR_STATUS_CFG[m.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center', alignItems: 'center' }}>
                          {canApprove && (
                            <Tooltip title="Aprobar mentor">
                              <IconButton size="small" onClick={() => handleApprove(m.id)} disabled={loadingAction} sx={{ color: '#16A34A' }}>
                                <CheckCircle fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canReject && (
                            <Tooltip title="Rechazar / Revocar mentor">
                              <IconButton size="small" onClick={() => handleReject(m.id)} disabled={loadingAction} sx={{ color: '#DC2626' }}>
                                <Cancel fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {canWithdraw && (
                            <Tooltip title="Dar de baja / Cancelar postulación">
                              <IconButton size="small" onClick={() => handleReject(m.id)} disabled={loadingAction} sx={{ color: '#DC2626' }}>
                                <Cancel fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {isAdmin && (
                            <Tooltip title="Eliminar de edición">
                              <IconButton size="small" onClick={() => setDeleteTarget(m)}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {total > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
              <IconButton
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                <ChevronLeft />
              </IconButton>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                Página {page} de {totalPages} ({total} usuarios)
              </Typography>
              <IconButton
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >
                <ChevronRight />
              </IconButton>
            </Box>
          )}
        </>
      )}

      {/* Register mentor */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar nuevo mentor</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Nombre *" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} fullWidth required />
            <TextField label="Apellido *" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} fullWidth required />
            <TextField label="Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} fullWidth required />
            
            {isCompanyManager ? (
              <TextField
                label="Empresa Patrocinadora"
                value={orgs.find(o => o.id === (orgId || form.organizationId))?.name ?? 'Mi Empresa'}
                fullWidth
                InputProps={{ readOnly: true }}
                helperText="El mentor se vinculará automáticamente a su empresa."
                sx={{ bgcolor: '#f8fafc' }}
              />
            ) : (
              <FormControl fullWidth required>
                <InputLabel>Organización / Empresa</InputLabel>
                <Select value={form.organizationId || orgId || ''} label="Organización / Empresa" onChange={e => setForm(f => ({ ...f, organizationId: e.target.value }))}>
                  {orgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <FormControl fullWidth required>
              <InputLabel>Edición (Convocatoria Abierta) *</InputLabel>
              <Select value={form.editionId} label="Edición (Convocatoria Abierta) *" onChange={e => setForm(f => ({ ...f, editionId: e.target.value }))}>
                {editions
                  .filter(e => !['FINISHED', 'ARCHIVED'].includes(e.status))
                  .map(e => (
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
