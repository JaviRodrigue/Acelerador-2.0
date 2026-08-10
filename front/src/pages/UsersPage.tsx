import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Chip, CircularProgress, IconButton, Alert, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Add, ChevronLeft, ChevronRight, Visibility, Edit, Delete, WorkspacePremium } from '@mui/icons-material';
import type { UserFilterResponse, UserRole } from '../types/user';
import type { Edition, EditionInfo } from '../types/edition';
import type { Organization } from '../types/organization';
import { getFilteredUsers, createUser, updateUser } from '../api/users.service';
import { getEditions, getCurrentEdition } from '../api/editions.service';
import { getAllOrganizations, associateUserOrganization } from '../api/organizations.service';
import { createParticipant } from '../api/participants.service';
import { createMentor } from '../api/mentors.service';
import { getPastApprovedUsers, bulkAddPastUsers } from '../api/participants.service';
import { getApiError } from '../api/auth.service';
import PastUsersDialog from '../components/edicion/PastUsersDialog';
import { issueBulkCertificates } from '../api/certificates.service';
import { CertificateType } from '../types/certificate';

const ROLES = [
  { value: 'PARTICIPANT', label: 'Participante' },
  { value: 'MENTOR', label: 'Mentor' },
  { value: 'JUDGE', label: 'Juez' },
  { value: 'NGO_MANAGER', label: 'Gestor ONG' },
  { value: 'COMPANY_MANAGER', label: 'Gestor Empresa' },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  PARTICIPANT: 'Participante',
  MENTOR: 'Mentor',
  JUDGE: 'Juez',
  NGO_MANAGER: 'Gestor ONG',
  COMPANY_MANAGER: 'Gestor Empresa',
};

const ROLE_COLORS: Record<string, { bg: string; color: string }> = {
  ADMIN:            { bg: '#FEE2E2', color: '#DC2626' },
  PARTICIPANT:      { bg: '#DBEAFE', color: '#1D4ED8' },
  MENTOR:           { bg: '#EDE9FE', color: '#6D28D9' },
  JUDGE:            { bg: '#DCFCE7', color: '#16A34A' },
  NGO_MANAGER:      { bg: '#FEF3C7', color: '#D97706' },
  COMPANY_MANAGER:  { bg: '#F1F5F9', color: '#475569' },
};

const STATUS_LABELS: Record<string, string> = {
  REGISTERED: 'Registrado',
  PENDING_VALIDATION: 'Pendiente validación',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
  ASSIGNED: 'Asignado',
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  FINISHED: 'Finalizado',
};

const PARTICIPANT_STATUS_LABELS: Record<string, string> = {
  ...STATUS_LABELS,
  PENDING_VALIDATION: 'Pendiente validación ONG',
  ASSIGNED: 'Asignado a equipo',
};

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  REGISTERED:         { bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:             { bg: '#DCFCE7', color: '#16A34A' },
  INACTIVE:           { bg: '#FEE2E2', color: '#DC2626' },
  FINISHED:           { bg: '#F1F5F9', color: '#475569' },
};

const LIMIT = 20;

const EMPTY_CREATE_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  password: '12345678',
  role: 'PARTICIPANT',
  organizationId: '',
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserFilterResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterEditionId, setFilterEditionId] = useState('');

  const [editions, setEditions] = useState<Edition[]>([]);
  const [currentEdition, setCurrentEdition] = useState<EditionInfo | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [pastUsersDialogOpen, setPastUsersDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [orgs, setOrgs] = useState<Organization[]>([]);

  const [detailTarget, setDetailTarget] = useState<UserFilterResponse | null>(null);
  const [editTarget, setEditTarget] = useState<UserFilterResponse | null>(null);
  const [editForm, setEditForm] = useState({ firstName: '', lastName: '', email: '' });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deactivateTarget, setDeactivateTarget] = useState<UserFilterResponse | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const [certLoading, setCertLoading] = useState(false);
  const [certResult, setCertResult] = useState<{ issued: number; skipped: number } | null>(null);

  const loadEditions = useCallback(async () => {
    try {
      const [eds, current] = await Promise.all([
        getEditions(),
        getCurrentEdition().catch(() => null),
      ]);
      setEditions(eds);
      setCurrentEdition(current);
      if (current) {
        setFilterEditionId(current.id);
      }
    } catch {
      // non-critical
    }
  }, []);

  const loadOrgs = useCallback(async () => {
    try {
      const data = await getAllOrganizations();
      setOrgs(data);
    } catch {
      // non-critical
    }
  }, []);

  const loadUsers = useCallback(async (p: number, editionIdOverride?: string) => {
    setLoading(true);
    setError('');
    try {
      const result = await getFilteredUsers({
        search: search || undefined,
        role: (filterRole || undefined) as UserRole | undefined,
        excludeRole: 'ADMIN' as UserRole,
        editionId: editionIdOverride !== undefined ? editionIdOverride : (filterEditionId || undefined),
        page: p,
        limit: LIMIT,
      });
      setUsers(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      setError(getApiError(err));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, filterRole, filterEditionId]);

  const initialLoadDone = useRef(false);

  useEffect(() => {
    const init = async () => {
      const [eds, current] = await Promise.all([
        getEditions(),
        getCurrentEdition().catch(() => null),
      ]);
      setEditions(eds);
      setCurrentEdition(current);
      if (current) {
        setFilterEditionId(current.id);
      }
      await loadOrgs();
      initialLoadDone.current = true;
      loadUsers(1, current?.id);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (initialLoadDone.current) {
      loadUsers(1);
    }
  }, [loadUsers]);

  const location = useLocation();
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const actionParam = searchParams.get('action');
    const roleParam = searchParams.get('role');

    if (actionParam === 'create' && roleParam) {
      setCreateForm(f => ({ ...f, role: roleParam }));
      setCreateOpen(true);
    }
  }, [location.search]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      loadUsers(1);
    }
  };

  const companyOrgs = orgs.filter(o =>
    o.type === 'COMPANY' || o.type === 'EDUCATIONAL_INSTITUTION'
  );
  const ngoOrgs = orgs.filter(o =>
    o.type === 'NGO'
  );

  const canCreateUsers = currentEdition?.status === 'OPEN';
  const canIssueCertificates = currentEdition?.status === 'CLOSING';

  const handleAddPastUsers = async (userIds: string[]) => {
    if (!currentEdition) return;
    try {
      await bulkAddPastUsers(currentEdition.id, userIds);
      await loadUsers(1);
    } catch (e) {
      console.error(e);
      setError(getApiError(e));
    }
  };

  const handleCreateUser = async () => {
    if (!createForm.firstName || !createForm.lastName || !createForm.email) return;
    if (!canCreateUsers) {
      setError('Solo se pueden crear usuarios durante la fase de convocatoria');
      return;
    }
    const needsOrg = ['PARTICIPANT', 'MENTOR', 'COMPANY_MANAGER', 'NGO_MANAGER', 'JUDGE'].includes(createForm.role);
    const needsEdition = ['PARTICIPANT', 'MENTOR', 'COMPANY_MANAGER', 'NGO_MANAGER', 'JUDGE'].includes(createForm.role);
    if (needsEdition && !currentEdition) {
      setError('No hay una edición activa para asignar el usuario');
      return;
    }
    if (needsOrg && !createForm.organizationId) {
      if (createForm.role === 'PARTICIPANT' || createForm.role === 'NGO_MANAGER') {
        setError('Debe seleccionar una ONG');
      } else if (createForm.role === 'JUDGE') {
        setError('Debe seleccionar una organización');
      } else {
        setError('Debe seleccionar una empresa');
      }
      return;
    }
    setCreateSubmitting(true);
    setError('');
    try {
      const user = await createUser({
        firstName: createForm.firstName,
        lastName: createForm.lastName,
        email: createForm.email,
        password: createForm.password,
        role: createForm.role as any,
      });

      if (createForm.role === 'MENTOR' || createForm.role === 'COMPANY_MANAGER' || createForm.role === 'NGO_MANAGER') {
        await associateUserOrganization({
          userId: user.id,
          organizationId: createForm.organizationId,
          role: createForm.role === 'COMPANY_MANAGER' || createForm.role === 'NGO_MANAGER' ? 'REPRESENTATIVE' : 'COLLABORATOR',
        });
      }

      if (currentEdition) {
        if (createForm.role === 'PARTICIPANT') {
          await createParticipant({
            editionId: currentEdition.id,
            userId: user.id,
            organizationId: createForm.organizationId,
          });
        } else if (createForm.role === 'MENTOR' || createForm.role === 'COMPANY_MANAGER' || createForm.role === 'NGO_MANAGER') {
          await createMentor({
            editionId: currentEdition.id,
            userId: user.id,
            organizationId: createForm.organizationId,
          });
        } else if (createForm.role === 'JUDGE') {
          await createParticipant({
            editionId: currentEdition.id,
            userId: user.id,
            organizationId: createForm.organizationId || '',
          });
        }
      }

      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE_FORM);
      await loadUsers(1);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleEditUser = async () => {
    if (!editTarget || !editForm.firstName || !editForm.lastName || !editForm.email) return;
    setEditSubmitting(true);
    setError('');
    try {
      await updateUser(editTarget.id, {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        email: editForm.email,
      });
      setEditTarget(null);
      await loadUsers(page);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeactivateUser = async () => {
    if (!deactivateTarget) return;
    setDeactivating(true);
    setError('');
    try {
      await updateUser(deactivateTarget.id, { active: false } as any);
      setDeactivateTarget(null);
      await loadUsers(page);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDeactivating(false);
    }
  };

  const statusLabel = (u: UserFilterResponse): string => {
    if (!u.editionStatus || !u.editionRole) return '—';
    if (u.editionRole === 'PARTICIPANT') {
      return PARTICIPANT_STATUS_LABELS[u.editionStatus] ?? u.editionStatus;
    }
    return STATUS_LABELS[u.editionStatus] ?? u.editionStatus;
  };

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>
          Usuarios
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title={canCreateUsers ? '' : 'Solo se pueden crear usuarios durante la fase de convocatoria'}>
            <span>
              <Button
                variant="contained"
                startIcon={<Add />}
                disabled={!canCreateUsers}
                onClick={() => { setCreateForm(EMPTY_CREATE_FORM); setCreateOpen(true); }}
                sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
              >
                Crear usuario
              </Button>
            </span>
          </Tooltip>
          {canIssueCertificates && (
            <Tooltip title="Emitir certificados de participación para participantes que finalizaron">
              <span>
                <Button
                  variant="contained"
                  startIcon={<WorkspacePremium />}
                  disabled={certLoading}
                  onClick={async () => {
                    if (!currentEdition) return;
                    setCertLoading(true);
                    setCertResult(null);
                    try {
                      const result = await issueBulkCertificates(currentEdition.id, CertificateType.PARTICIPATION);
                      setCertResult(result);
                    } catch (err) {
                      setError(getApiError(err));
                    } finally {
                      setCertLoading(false);
                    }
                  }}
                  sx={{ bgcolor: '#059669', '&:hover': { bgcolor: '#047857' } }}
                >
                  {certLoading ? 'Emitiendo...' : 'Emitir certificados'}
                </Button>
              </span>
            </Tooltip>
          )}
        </Box>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {certResult && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setCertResult(null)}>
          Se emitieron <strong>{certResult.issued}</strong> certificado(s).
          {certResult.skipped > 0 && <> Ya existentes: <strong>{certResult.skipped}</strong> omitido(s).</>}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar por nombre o email..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          sx={{ minWidth: 260, bgcolor: '#fff' }}
        />
        <FormControl size="small" sx={{ minWidth: 160, bgcolor: '#fff' }}>
          <InputLabel>Rol</InputLabel>
          <Select
            value={filterRole}
            label="Rol"
            onChange={e => setFilterRole(e.target.value)}
          >
            <MenuItem value="">Todos los roles</MenuItem>
            {ROLES.map(r => (
              <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff' }}>
          <InputLabel>Edición</InputLabel>
          <Select
            value={filterEditionId}
            label="Edición"
            onChange={e => setFilterEditionId(e.target.value)}
          >
            <MenuItem value="">Todas las ediciones</MenuItem>
            {editions.map(e => (
              <MenuItem key={e.id} value={e.id}>
                {e.name}{currentEdition?.id === e.id ? ' (Activa)' : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined" sx={{ border: '1px solid #E2E8F0' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #E2E8F0', py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Nombre</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Rol</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4, color: '#64748B' }}>
                      No se encontraron usuarios
                    </TableCell>
                  </TableRow>
                )}
                {users.map(u => (
                  <TableRow
                    key={u.id}
                    sx={{ '& td': { borderBottom: '1px solid #E2E8F0', py: 1.8 } }}
                  >
                    <TableCell sx={{ fontWeight: 500, color: '#0F172A', fontSize: 13 }}>
                      {`${u.firstName} ${u.lastName}`}
                    </TableCell>
                    <TableCell sx={{ color: '#64748B', fontSize: 13 }}>{u.email}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {u.roles.length === 0 ? (
                          <Typography variant="caption" color="text.secondary">—</Typography>
                        ) : (
                          u.roles.map((roleName: string) => {
                            const cfg = ROLE_COLORS[roleName] ?? { bg: '#F1F5F9', color: '#475569' };
                            return (
                              <Chip
                                key={roleName}
                                label={ROLE_LABELS[roleName] ?? roleName}
                                size="small"
                                sx={{
                                  bgcolor: cfg.bg,
                                  color: cfg.color,
                                  fontWeight: 600,
                                  fontSize: 11,
                                }}
                              />
                            );
                          })
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {u.editionStatus ? (
                        <Chip
                          label={statusLabel(u)}
                          size="small"
                          sx={{
                            bgcolor: STATUS_COLORS[u.editionStatus]?.bg ?? '#F1F5F9',
                            color: STATUS_COLORS[u.editionStatus]?.color ?? '#475569',
                            fontWeight: 600,
                            fontSize: 11,
                          }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">—</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => setDetailTarget(u)}
                          sx={{ color: '#64748B' }}
                        >
                          <Visibility fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => { setEditTarget(u); setEditForm({ firstName: u.firstName, lastName: u.lastName, email: u.email }); }}
                          sx={{ color: '#6366F1' }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeactivateTarget(u)}
                          sx={{ color: '#DC2626' }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
              <IconButton
                disabled={page <= 1}
                onClick={() => loadUsers(page - 1)}
              >
                <ChevronLeft />
              </IconButton>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                Página {page} de {totalPages} ({total} usuarios)
              </Typography>
              <IconButton
                disabled={page >= totalPages}
                onClick={() => loadUsers(page + 1)}
              >
                <ChevronRight />
              </IconButton>
            </Box>
          )}
        </>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Crear nuevo usuario</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {currentEdition && (
              <Button
                variant="outlined"
                onClick={() => {
                  setCreateOpen(false);
                  setPastUsersDialogOpen(true);
                }}
                sx={{ mb: 2 }}
              >
                Agregar participantes de ediciones anteriores
              </Button>
            )}
            <TextField
              label="Nombre"
              value={createForm.firstName}
              onChange={e => setCreateForm(f => ({ ...f, firstName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Apellido"
              value={createForm.lastName}
              onChange={e => setCreateForm(f => ({ ...f, lastName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={createForm.email}
              onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Contraseña"
              type="password"
              value={createForm.password}
              fullWidth
              required
              disabled
            />
            <FormControl fullWidth required>
              <InputLabel>Rol</InputLabel>
              <Select
                value={createForm.role}
                label="Rol"
                onChange={e => setCreateForm(f => ({ ...f, role: e.target.value, organizationId: '' }))}
              >
                {ROLES.map(r => (
                  <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            {createForm.role === 'PARTICIPANT' && (
              <FormControl fullWidth required>
                <InputLabel>ONG</InputLabel>
                <Select
                  value={createForm.organizationId}
                  label="ONG"
                  onChange={e => setCreateForm(f => ({ ...f, organizationId: e.target.value }))}
                >
                  {ngoOrgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {createForm.role === 'MENTOR' && (
              <FormControl fullWidth required>
                <InputLabel>Empresa</InputLabel>
                <Select
                  value={createForm.organizationId}
                  label="Empresa"
                  onChange={e => setCreateForm(f => ({ ...f, organizationId: e.target.value }))}
                >
                  {companyOrgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {createForm.role === 'COMPANY_MANAGER' && (
              <FormControl fullWidth required>
                <InputLabel>Empresa</InputLabel>
                <Select
                  value={createForm.organizationId}
                  label="Empresa"
                  onChange={e => setCreateForm(f => ({ ...f, organizationId: e.target.value }))}
                >
                  {companyOrgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {createForm.role === 'NGO_MANAGER' && (
              <FormControl fullWidth required>
                <InputLabel>ONG</InputLabel>
                <Select
                  value={createForm.organizationId}
                  label="ONG"
                  onChange={e => setCreateForm(f => ({ ...f, organizationId: e.target.value }))}
                >
                  {ngoOrgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {createForm.role === 'JUDGE' && (
              <FormControl fullWidth required>
                <InputLabel>Organización</InputLabel>
                <Select
                  value={createForm.organizationId}
                  label="Organización"
                  onChange={e => setCreateForm(f => ({ ...f, organizationId: e.target.value }))}
                >
                  {orgs.map(o => (
                    <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            <Alert severity="info" sx={{ mt: 1 }}>
              Todos los usuarios se registran con la contraseña: <strong>12345678</strong>
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            disabled={createSubmitting || !createForm.firstName || !createForm.lastName || !createForm.email || (['PARTICIPANT', 'MENTOR', 'COMPANY_MANAGER', 'NGO_MANAGER', 'JUDGE'].includes(createForm.role) && !createForm.organizationId)}
          >
            {createSubmitting ? 'Creando...' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!detailTarget} onClose={() => setDetailTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Detalle del usuario</DialogTitle>
        <DialogContent>
          {detailTarget && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 1 }}>
              <Box><Typography variant="caption" color="text.secondary">Nombre</Typography><Typography variant="body1">{detailTarget.fullName}</Typography></Box>
              <Box><Typography variant="caption" color="text.secondary">Email</Typography><Typography variant="body1">{detailTarget.email}</Typography></Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Rol</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                  {detailTarget.roles.map(role => (
                    <Chip key={role} label={ROLE_LABELS[role] ?? role} size="small" sx={{ bgcolor: ROLE_COLORS[role]?.bg ?? '#F1F5F9', color: ROLE_COLORS[role]?.color ?? '#475569', fontWeight: 600 }} />
                  ))}
                </Box>
              </Box>
              {detailTarget.editionStatus && (
                <Box>
                  <Typography variant="caption" color="text.secondary">Estado en edición</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={statusLabel(detailTarget)}
                      size="small"
                      sx={{ bgcolor: STATUS_COLORS[detailTarget.editionStatus]?.bg ?? '#F1F5F9', color: STATUS_COLORS[detailTarget.editionStatus]?.color ?? '#475569', fontWeight: 600 }}
                    />
                  </Box>
                </Box>
              )}
              <Box><Typography variant="caption" color="text.secondary">Activo</Typography><Typography variant="body1">{detailTarget.active ? 'Sí' : 'No'}</Typography></Box>
              <Box><Typography variant="caption" color="text.secondary">Creado</Typography><Typography variant="body1">{new Date(detailTarget.createdAt).toLocaleDateString()}</Typography></Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailTarget(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editTarget} onClose={() => setEditTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Editar usuario</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre"
              value={editForm.firstName}
              onChange={e => setEditForm(f => ({ ...f, firstName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Apellido"
              value={editForm.lastName}
              onChange={e => setEditForm(f => ({ ...f, lastName: e.target.value }))}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={editForm.email}
              onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
              fullWidth
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTarget(null)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleEditUser}
            disabled={editSubmitting || !editForm.firstName || !editForm.lastName || !editForm.email}
          >
            {editSubmitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deactivate dialog */}
      <Dialog open={!!deactivateTarget} onClose={() => setDeactivateTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Desactivar usuario</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Desactivar la cuenta de <strong>{deactivateTarget?.fullName ?? 'este usuario'}</strong>?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            El usuario quedará desactivado y no podrá acceder al sistema.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeactivateTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeactivateUser} disabled={deactivating}>
            {deactivating ? 'Desactivando...' : 'Desactivar'}
          </Button>
        </DialogActions>
      </Dialog>

      <PastUsersDialog
        open={pastUsersDialogOpen}
        onClose={() => setPastUsersDialogOpen(false)}
        title="Agregar Participantes Aprobados Previos"
        fetchUsers={async () => {
          if (!currentEdition) return [];
          return getPastApprovedUsers(currentEdition.id);
        }}
        onAdd={handleAddPastUsers}
      />
    </Box>
  );
}
