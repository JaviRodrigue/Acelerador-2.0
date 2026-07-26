import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Chip, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel, IconButton, Switch, FormControlLabel,
  Tabs, Tab, TablePagination, LinearProgress,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import type { Organization, OrganizationType, CreateOrganizationDto, CreateOrganizationReferentDto } from '../types/organization';
import { ORG_TYPE_LABELS, ORG_TYPE_COLORS, ORG_MEMBER_ROLE_LABELS } from '../types/organization';
import { getOrganizations, getOrganization, createOrganization, updateOrganization, deleteOrganization, associateUserOrganization, removeOrganizationMember } from '../api/organizations.service';
import { getUsers } from '../api/users.service';
import type { UserProfile } from '../types/user';
import { getApiError } from '../api/auth.service';
import { getEditions, getCurrentEdition } from '../api/editions.service';
import type { Edition } from '../types/edition';

function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

const EMPTY_REFERENT: CreateOrganizationReferentDto = { firstName: '', lastName: '', email: '', jobTitle: '' };
const EMPTY_FORM: CreateOrganizationDto = { name: '', type: 'NGO', description: '', referents: [] };

const TAB_TYPES: { key: string; type: OrganizationType | null; label: string }[] = [
  { key: 'all', type: null, label: 'Todas' },
  { key: 'NGO', type: 'NGO', label: 'ONGs' },
  { key: 'COMPANY', type: 'COMPANY', label: 'Empresas' },
  { key: 'EDUCATIONAL_INSTITUTION', type: 'EDUCATIONAL_INSTITUTION', label: 'Inst. Educativas' },
];

export default function OrganizacionesPage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState(0);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [editionFilter, setEditionFilter] = useState('');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [total, setTotal] = useState(0);

  const [detailOrg, setDetailOrg] = useState<Organization | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState<CreateOrganizationDto>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');

  const [editTarget, setEditTarget] = useState<Organization | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', type: 'NGO' as OrganizationType, description: '', active: true });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('COLLABORATOR');
  const [addMemberError, setAddMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [eds, current] = await Promise.all([
          getEditions(),
          getCurrentEdition().catch(() => null),
        ]);
        setEditions(eds);
        if (current) {
          setEditionFilter(current.id);
        }
      } catch {
        // non-critical
      }
    };
    init();
  }, []);

  const fetchOrgs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const activeType = TAB_TYPES[activeTab].type;
      const result = await getOrganizations({
        type: activeType ?? undefined,
        editionId: editionFilter || undefined,
        page: page + 1,
        limit: rowsPerPage,
      });
      setOrgs(result.data);
      setTotal(result.total);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  }, [activeTab, editionFilter, page, rowsPerPage]);

  useEffect(() => {
    fetchOrgs();
  }, [fetchOrgs]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleOpenDetail = (org: Organization) => {
    setDetailOrg(org);
    setDetailOpen(true);
  };

  const refreshDetail = async () => {
    if (!detailOrg) return;
    try {
      const fresh = await getOrganization(detailOrg.id);
      setDetailOrg(fresh);
    } catch { /* ignore */ }
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setDetailOrg(null);
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await removeOrganizationMember(memberId);
      await refreshDetail();
      fetchOrgs();
    } catch (e) {
      alert(getApiError(e));
    }
  };

  const handleOpenAddMember = async () => {
    setAddMemberError('');
    setSelectedUserId('');
    setSelectedRole('COLLABORATOR');
    setAddMemberOpen(true);
    try {
      const users = await getUsers();
      setAvailableUsers(users);
    } catch {
      setAvailableUsers([]);
    }
  };

  const handleCloseAddMember = () => {
    setAddMemberOpen(false);
    setSelectedUserId('');
    setAddMemberError('');
  };

  const handleAddMember = async () => {
    if (!selectedUserId || !detailOrg) return;
    setAddingMember(true);
    setAddMemberError('');
    try {
      await associateUserOrganization({ userId: selectedUserId, organizationId: detailOrg.id, role: selectedRole });
      handleCloseAddMember();
      await refreshDetail();
      fetchOrgs();
    } catch (e) {
      setAddMemberError(getApiError(e));
    } finally {
      setAddingMember(false);
    }
  };

  const handleOpenCreate = () => {
    const defaultType = TAB_TYPES[activeTab].type ?? 'NGO';
    setForm({ ...EMPTY_FORM, type: defaultType });
    setCreateError('');
    setCreateOpen(true);
  };

  const handleCloseCreate = () => {
    setCreateOpen(false);
    setForm(EMPTY_FORM);
    setCreateError('');
  };

  const addReferent = () => {
    setForm(f => ({ ...f, referents: [...(f.referents ?? []), { ...EMPTY_REFERENT }] }));
  };

  const removeReferent = (i: number) => {
    setForm(f => ({ ...f, referents: f.referents?.filter((_, idx) => idx !== i) }));
  };

  const updateReferent = (i: number, field: keyof CreateOrganizationReferentDto, value: string) => {
    setForm(f => {
      const refs = [...(f.referents ?? [])];
      refs[i] = { ...refs[i], [field]: value };
      return { ...f, referents: refs };
    });
  };

  const handleCreate = async () => {
    if (!form.name) return;
    setSubmitting(true);
    setCreateError('');
    try {
      await createOrganization(form);
      handleCloseCreate();
      fetchOrgs();
    } catch (e) {
      setCreateError(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (org: Organization) => {
    setEditTarget(org);
    setEditForm({ name: org.name, type: org.type, description: org.description ?? '', active: org.active });
    setEditError('');
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditTarget(null);
    setEditError('');
  };

  const handleEdit = async () => {
    if (!editTarget || !editForm.name) return;
    setEditSubmitting(true);
    setEditError('');
    try {
      await updateOrganization(editTarget.id, {
        name: editForm.name,
        type: editForm.type,
        description: editForm.description || undefined,
        active: editForm.active,
      });
      handleCloseEdit();
      fetchOrgs();
    } catch (e) {
      setEditError(getApiError(e));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleOpenDelete = (org: Organization) => {
    setDeleteTarget(org);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteOrganization(deleteTarget.id);
      setDeleteOpen(false);
      setDeleteTarget(null);
      fetchOrgs();
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const currentTabType = TAB_TYPES[activeTab].type;

  if (loading && orgs.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100%', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
          Organizaciones
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
          sx={{ bgcolor: '#6366F1', borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
        >
          + Registrar organización
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_, v) => { setActiveTab(v); setPage(0); }}
          sx={{
            minHeight: 36,
            '& .MuiTab-root': { minHeight: 36, textTransform: 'none', fontWeight: 600, fontSize: 13 },
          }}
        >
          {TAB_TYPES.map((tab) => (
            <Tab key={tab.key} label={tab.label} />
          ))}
        </Tabs>
        <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff' }}>
          <InputLabel>Edición</InputLabel>
          <Select
            value={editionFilter}
            label="Edición"
            onChange={e => { setEditionFilter(e.target.value); setPage(0); }}
          >
            <MenuItem value="">Todas las ediciones</MenuItem>
            {editions.map(e => (
              <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ border: '1px solid #E2E8F0', position: 'relative' }}>
        {loading && orgs.length > 0 && (
          <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
        )}
        <Table>
          <TableHead>
            <TableRow sx={{ '& th': { borderBottom: '1px solid #E2E8F0', py: 1.5 } }}>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Nombre</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Tipo</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Ediciones</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Contacto</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Descripción</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Estado</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orgs.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: '#64748B' }}>
                  No se encontraron organizaciones
                </TableCell>
              </TableRow>
            )}
            {orgs.map(org => {
              const contact = org.members?.[0]?.user;
              return (
                <TableRow
                  key={org.id}
                  sx={{ '& td': { borderBottom: '1px solid #E2E8F0', py: 2 } }}
                >
                  <TableCell sx={{ fontWeight: 500, color: '#0F172A', fontSize: 13 }}>
                    {org.name}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ORG_TYPE_LABELS[org.type] ?? org.type}
                      size="small"
                      color={ORG_TYPE_COLORS[org.type] ?? 'default'}
                      sx={{ fontWeight: 600, fontSize: 11 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {(org.editions ?? []).length === 0 ? (
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>—</Typography>
                      ) : (
                        org.editions.map(e => (
                          <Chip key={e.id} label={e.name} size="small" sx={{ fontSize: 11, fontWeight: 500 }} />
                        ))
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: '#64748B', fontSize: 13 }}>
                    {contact ? `${contact.firstName} ${contact.lastName}` : '—'}
                    <br />
                    <Typography component="span" variant="caption" sx={{ color: '#64748B' }}>
                      {contact?.email ?? ''}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: '#0F172A', fontSize: 13, maxWidth: 200 }}>
                    {org.description ?? '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={org.active ? 'Activa' : 'Inactiva'}
                      size="small"
                      sx={{
                        borderRadius: 3,
                        bgcolor: org.active ? 'rgba(16, 185, 129, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                        color: org.active ? '#10B981' : '#94A3B8',
                        fontWeight: 600,
                        fontSize: 11,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Typography
                        component="a"
                        href="#"
                        sx={{ color: '#6366F1', fontWeight: 600, fontSize: 13, textDecoration: 'none', cursor: 'pointer' }}
                        onClick={e => { e.preventDefault(); handleOpenDetail(org); }}
                      >
                        Ver detalle
                      </Typography>
                      <IconButton size="small" onClick={() => handleOpenEdit(org)}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => handleOpenDelete(org)}><Delete fontSize="small" /></IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {total > rowsPerPage && (
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 20, 50]}
          labelRowsPerPage="Filas por página"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
          sx={{ mt: 2 }}
        />
      )}

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onClose={handleCloseDetail} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {detailOrg?.name ?? 'Organización'}
          {detailOrg && (
            <Chip label={ORG_TYPE_LABELS[detailOrg.type]} color={ORG_TYPE_COLORS[detailOrg.type]} size="small" />
          )}
        </DialogTitle>
        <DialogContent>
          {detailOrg && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">Descripción</Typography>
                <Typography variant="body1">{detailOrg.description ?? '—'}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>Ediciones</Typography>
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {(detailOrg.editions ?? []).length === 0 ? (
                    <Typography variant="body2" color="text.secondary">Sin ediciones asignadas</Typography>
                  ) : (
                    detailOrg.editions.map(e => (
                      <Chip key={e.id} label={e.name} size="small" sx={{ fontWeight: 500 }} />
                    ))
                  )}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 4 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Estado</Typography>
                  <Chip
                    label={detailOrg.active ? 'Activa' : 'Inactiva'}
                    size="small"
                    sx={{
                      mt: 0.5,
                      bgcolor: detailOrg.active ? 'rgba(16, 185, 129, 0.15)' : 'rgba(148, 163, 184, 0.15)',
                      color: detailOrg.active ? '#10B981' : '#94A3B8',
                      fontWeight: 600,
                    }}
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">Registrada</Typography>
                  <Typography variant="body1">{formatDate(detailOrg.createdAt)}</Typography>
                </Box>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Miembros ({detailOrg.members.length})
                  </Typography>
                  <Button size="small" variant="outlined" onClick={handleOpenAddMember}>+ Agregar</Button>
                </Box>
                {detailOrg.members.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">Sin miembros</Typography>
                ) : (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Nombre</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Email</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12 }}>Rol</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: 12, width: 40 }} />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {detailOrg.members.map(m => (
                          <TableRow key={m.id}>
                            <TableCell>{m.user.firstName} {m.user.lastName}</TableCell>
                            <TableCell>{m.user.email}</TableCell>
                            <TableCell>{ORG_MEMBER_ROLE_LABELS[m.role] ?? m.role}</TableCell>
                            <TableCell>
                              <IconButton size="small" onClick={() => handleRemoveMember(m.id)}>
                                <Delete fontSize="small" sx={{ color: '#EF4444' }} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetail}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createOpen} onClose={handleCloseCreate} maxWidth="sm" fullWidth>
        <DialogTitle>Registrar organización</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {createError && <Typography color="error" variant="body2">{createError}</Typography>}
            <TextField
              label="Nombre"
              fullWidth
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>Tipo</InputLabel>
              <Select
                value={form.type}
                label="Tipo"
                onChange={e => setForm(f => ({ ...f, type: e.target.value as OrganizationType }))}
              >
                {(Object.entries(ORG_TYPE_LABELS) as [OrganizationType, string][]).map(([key, label]) => (
                  <MenuItem key={key} value={key}>{label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2" color="text.secondary">Referentes</Typography>
                <Button size="small" variant="outlined" onClick={addReferent}>+ Agregar</Button>
              </Box>
              {(form.referents ?? []).map((ref, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <TextField size="small" label="Nombre" value={ref.firstName} onChange={e => updateReferent(i, 'firstName', e.target.value)} sx={{ flex: 1, minWidth: 100 }} />
                    <TextField size="small" label="Apellido" value={ref.lastName} onChange={e => updateReferent(i, 'lastName', e.target.value)} sx={{ flex: 1, minWidth: 100 }} />
                    <TextField size="small" label="Email" value={ref.email} onChange={e => updateReferent(i, 'email', e.target.value)} sx={{ flex: 1, minWidth: 140 }} />
                    <TextField size="small" label="Cargo" value={ref.jobTitle ?? ''} onChange={e => updateReferent(i, 'jobTitle', e.target.value)} sx={{ flex: 1, minWidth: 100 }} />
                  </Box>
                  <IconButton size="small" onClick={() => removeReferent(i)} sx={{ mt: 0.5 }}><Delete fontSize="small" /></IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCreate}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !form.name}>
            {submitting ? 'Registrando...' : 'Registrar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={handleCloseEdit} maxWidth="sm" fullWidth>
        <DialogTitle>Editar organización</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {editError && <Typography color="error" variant="body2">{editError}</Typography>}
            <TextField
              label="Nombre"
              fullWidth
              value={editForm.name}
              onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>Tipo</InputLabel>
              <Select
                value={editForm.type}
                label="Tipo"
                onChange={e => setEditForm(f => ({ ...f, type: e.target.value as OrganizationType }))}
              >
                {(Object.entries(ORG_TYPE_LABELS) as [OrganizationType, string][]).map(([key, label]) => (
                  <MenuItem key={key} value={key}>{label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              value={editForm.description}
              onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.active}
                  onChange={e => setEditForm(f => ({ ...f, active: e.target.checked }))}
                />
              }
              label={editForm.active ? 'Activa' : 'Inactiva'}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEdit}>Cancelar</Button>
          <Button variant="contained" onClick={handleEdit} disabled={editSubmitting || !editForm.name}>
            {editSubmitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar organización</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de eliminar <strong>{deleteTarget?.name}</strong>? Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={addMemberOpen} onClose={handleCloseAddMember} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar miembro a {detailOrg?.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {addMemberError && <Typography color="error" variant="body2">{addMemberError}</Typography>}
            <FormControl fullWidth>
              <InputLabel>Usuario</InputLabel>
              <Select
                value={selectedUserId}
                label="Usuario"
                onChange={e => setSelectedUserId(e.target.value)}
              >
                {availableUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.firstName} {u.lastName} — {u.email}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Rol en la organización</InputLabel>
              <Select
                value={selectedRole}
                label="Rol en la organización"
                onChange={e => setSelectedRole(e.target.value)}
              >
                <MenuItem value="REPRESENTATIVE">Representante</MenuItem>
                <MenuItem value="COORDINATOR">Coordinador</MenuItem>
                <MenuItem value="COLLABORATOR">Colaborador</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAddMember}>Cancelar</Button>
          <Button variant="contained" onClick={handleAddMember} disabled={addingMember || !selectedUserId}>
            {addingMember ? 'Agregando...' : 'Agregar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
