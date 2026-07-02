import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Card, CardContent, IconButton, Menu, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, CircularProgress, Tabs, Tab, Table, TableBody, TableCell,
  TableContainer, Paper, TableHead, TableRow,
} from '@mui/material';
import { Add, MoreVert } from '@mui/icons-material';
import type { Edition, EditionStatus, EditionDetail, UpdateEditionDto } from '../types/edition';
import { getEditions, createEdition, updateEdition, getEdition, deleteEdition } from '../api/editions.service';
import { getApiError } from '../api/auth.service';

const STATUS_CFG: Record<EditionStatus, { label: string; bg: string; color: string }> = {
  PLANNED:  { label: 'Planificación', bg: '#FEF3C7', color: '#D97706' },
  OPEN:     { label: 'Convocatoria',  bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:   { label: 'Ejecución',     bg: '#EDE9FE', color: '#6D28D9' },
  CLOSING:  { label: 'Cerrando',      bg: '#FEF3C7', color: '#D97706' },
  FINISHED: { label: 'Finalizada',    bg: '#F1F5F9', color: '#475569' },
  ARCHIVED: { label: 'Archivada',     bg: '#F8FAFC', color: '#64748B' },
};

function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

const EMPTY_FORM = { name: '', description: '', startDate: '', endDate: '' };

export default function EdicionesPage() {
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuEdition, setMenuEdition] = useState<Edition | null>(null);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingEdition, setEditingEdition] = useState<Edition | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editStatus, setEditStatus] = useState<EditionStatus | ''>('');

  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [viewEdition, setViewEdition] = useState<EditionDetail | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewTab, setViewTab] = useState(0);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Edition | null>(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    getEditions()
      .then(setEditions)
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return editions.filter(e => {
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus && e.status !== filterStatus) return false;
      if (filterYear) {
        const year = new Date(e.startDate).getFullYear().toString();
        if (year !== filterYear) return false;
      }
      return true;
    });
  }, [editions, search, filterStatus, filterYear]);

  const years = useMemo(() => {
    const set = new Set(editions.map(e => new Date(e.startDate).getFullYear().toString()));
    return [...set].sort();
  }, [editions]);

  const handleCreate = async () => {
    if (!form.name || !form.startDate || !form.endDate) return;
    setSubmitting(true);
    try {
      await createEdition(form);
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      const data = await getEditions();
      setEditions(data);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setForm(EMPTY_FORM);
  };

  const handleView = async (id: string) => {
    setMenuAnchor(null);
    setViewLoading(true);
    setViewDialogOpen(true);
    try {
      const data = await getEdition(id);
      setViewEdition(data);
    } catch (e) {
      setError(getApiError(e));
      setViewDialogOpen(false);
    } finally {
      setViewLoading(false);
    }
  };

  const handleCloseView = () => {
    setViewDialogOpen(false);
    setViewEdition(null);
    setViewTab(0);
  };

  const handleOpenEdit = (edition: Edition) => {
    setEditingEdition(edition);
    setEditForm({
      name: edition.name,
      description: edition.description ?? '',
      startDate: edition.startDate.slice(0, 10),
      endDate: edition.endDate.slice(0, 10),
    });
    setEditStatus(edition.status);
    setMenuAnchor(null);
    setEditDialogOpen(true);
  };

  const handleEdit = async () => {
    if (!editingEdition || !editForm.name || !editForm.startDate || !editForm.endDate) return;
    setSubmitting(true);
    try {
      const dto: UpdateEditionDto = {
        name: editForm.name,
        description: editForm.description || undefined,
        startDate: editForm.startDate,
        endDate: editForm.endDate,
      };
      if (editStatus) dto.status = editStatus as EditionStatus;
      await updateEdition(editingEdition.id, dto);
      setEditDialogOpen(false);
      setEditingEdition(null);
      const data = await getEditions();
      setEditions(data);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setEditingEdition(null);
  };

  const handleArchive = async () => {
    if (!menuEdition) return;
    setMenuAnchor(null);
    try {
      await updateEdition(menuEdition.id, { status: 'ARCHIVED' });
      const data = await getEditions();
      setEditions(data);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleDeleteClick = (edition: Edition) => {
    setMenuAnchor(null);
    setDeleteTarget(edition);
    setConfirmDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEdition(deleteTarget.id);
      setConfirmDeleteOpen(false);
      setDeleteTarget(null);
      const data = await getEditions();
      setEditions(data);
      setError('');
    } catch (e) {
      setError(getApiError(e));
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
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>Ediciones</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
          sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
        >
          Nueva edición
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar edición..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 240, bgcolor: '#fff' }}
        />
        <FormControl size="small" sx={{ minWidth: 140, bgcolor: '#fff' }}>
          <InputLabel>Estado</InputLabel>
          <Select value={filterStatus} label="Estado" onChange={e => setFilterStatus(e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            {(Object.entries(STATUS_CFG) as [EditionStatus, typeof STATUS_CFG[EditionStatus]][]).map(([key, cfg]) => (
              <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120, bgcolor: '#fff' }}>
          <InputLabel>Año</InputLabel>
          <Select value={filterYear} label="Año" onChange={e => setFilterYear(e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            {years.map(y => (
              <MenuItem key={y} value={y}>{y}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filtered.map(edition => {
          const cfg = STATUS_CFG[edition.status];
          return (
            <Card
              key={edition.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                p: 2,
                borderRadius: 2,
                border: '1px solid #E2E8F0',
                bgcolor: '#fff',
              }}
            >
              <CardContent sx={{ flex: 1, py: 0 }}>
                <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1rem' }}>
                  {edition.name}
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                  Inicio: {formatDate(edition.startDate)} · Fin: {formatDate(edition.endDate)}
                  {edition.teamCount !== undefined && ` · Equipos: ${edition.teamCount}`}
                </Typography>
              </CardContent>
              <Chip
                label={cfg.label}
                size="small"
                sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600, mr: 1 }}
              />
              <IconButton onClick={e => { setMenuAnchor(e.currentTarget); setMenuEdition(edition); }}>
                <MoreVert />
              </IconButton>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            No se encontraron ediciones
          </Typography>
        )}
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem onClick={() => menuEdition && handleView(menuEdition.id)}>Ver</MenuItem>
        <MenuItem onClick={() => menuEdition && handleOpenEdit(menuEdition)}>Editar</MenuItem>
        <MenuItem onClick={handleArchive}>Archivar</MenuItem>
        <MenuItem
          onClick={() => menuEdition && handleDeleteClick(menuEdition)}
          sx={{ color: 'error.main' }}
        >
          Eliminar
        </MenuItem>
      </Menu>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Nueva edición</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre"
              fullWidth
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <TextField
              label="Fecha inicio"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <TextField
              label="Fecha fin"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={form.endDate}
              onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !form.name}>
            {submitting ? 'Creando...' : 'Crear edición'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editDialogOpen} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Editar edición</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre"
              fullWidth
              value={editForm.name}
              onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
            />
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              value={editForm.description}
              onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
            />
            <TextField
              label="Fecha inicio"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={editForm.startDate}
              onChange={e => setEditForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <TextField
              label="Fecha fin"
              type="date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={editForm.endDate}
              onChange={e => setEditForm(f => ({ ...f, endDate: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select
                value={editStatus}
                label="Estado"
                onChange={e => setEditStatus(e.target.value as EditionStatus)}
              >
                {(Object.entries(STATUS_CFG) as [EditionStatus, typeof STATUS_CFG[EditionStatus]][]).map(([key, cfg]) => (
                  <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEditDialog}>Cancelar</Button>
          <Button variant="contained" onClick={handleEdit} disabled={submitting || !editForm.name}>
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={viewDialogOpen} onClose={handleCloseView} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {viewEdition?.name ?? 'Edición'}
          {viewEdition && (
            <Chip
              label={viewEdition.statusLabel}
              size="small"
              sx={{
                bgcolor: STATUS_CFG[viewEdition.status].bg,
                color: STATUS_CFG[viewEdition.status].color,
                fontWeight: 600,
              }}
            />
          )}
        </DialogTitle>
        <DialogContent>
          {viewLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : viewEdition ? (
            <>
              <Tabs value={viewTab} onChange={(_, v) => setViewTab(v)} sx={{ mb: 2 }}>
                <Tab label="General" />
                <Tab label={`Equipos (${viewEdition.teams.length})`} />
                <Tab label={`Proyectos (${viewEdition.projects.length})`} />
                <Tab label={`Participantes (${viewEdition.participants.length})`} />
                <Tab label={`Mentores (${viewEdition.mentors.length})`} />
                <Tab label={`Hitos (${viewEdition.milestones.length})`} />
              </Tabs>

              {viewTab === 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Typography variant="body1"><strong>Descripción:</strong> {viewEdition.description ?? '—'}</Typography>
                  <Typography variant="body1"><strong>Inicio:</strong> {formatDate(viewEdition.startDate)}</Typography>
                  <Typography variant="body1"><strong>Fin:</strong> {formatDate(viewEdition.endDate)}</Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2 }}>
                    {[
                      { label: 'Equipos', count: viewEdition.teams.length },
                      { label: 'Proyectos', count: viewEdition.projects.length },
                      { label: 'Participantes', count: viewEdition.participants.length },
                      { label: 'Mentores', count: viewEdition.mentors.length },
                      { label: 'Hitos', count: viewEdition.milestones.length },
                    ].map(item => (
                      <Paper key={item.label} variant="outlined" sx={{ flex: 1, minWidth: 120, p: 2, textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{item.count}</Typography>
                        <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                      </Paper>
                    ))}
                  </Box>
                </Box>
              )}

              {viewTab === 1 && viewEdition.teams.length === 0 && <Typography color="text.secondary">Sin equipos</Typography>}
              {viewTab === 1 && viewEdition.teams.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewEdition.teams.map(t => (
                        <TableRow key={t.id}>
                          <TableCell>{t.name}</TableCell>
                          <TableCell><Chip label={t.statusLabel} size="small" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {viewTab === 2 && viewEdition.projects.length === 0 && <Typography color="text.secondary">Sin proyectos</Typography>}
              {viewTab === 2 && viewEdition.projects.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Título</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewEdition.projects.map(p => (
                        <TableRow key={p.id}>
                          <TableCell>{p.title}</TableCell>
                          <TableCell><Chip label={p.statusLabel} size="small" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {viewTab === 3 && viewEdition.participants.length === 0 && <Typography color="text.secondary">Sin participantes</Typography>}
              {viewTab === 3 && viewEdition.participants.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Organización</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewEdition.participants.map(p => (
                        <TableRow key={p.id}>
                          <TableCell>{p.user.firstName} {p.user.lastName}</TableCell>
                          <TableCell>{p.user.email}</TableCell>
                          <TableCell>{p.organization?.name ?? '—'}</TableCell>
                          <TableCell><Chip label={p.statusLabel} size="small" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {viewTab === 4 && viewEdition.mentors.length === 0 && <Typography color="text.secondary">Sin mentores</Typography>}
              {viewTab === 4 && viewEdition.mentors.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Organización</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewEdition.mentors.map(m => (
                        <TableRow key={m.id}>
                          <TableCell>{m.user.firstName} {m.user.lastName}</TableCell>
                          <TableCell>{m.user.email}</TableCell>
                          <TableCell>{m.organization?.name ?? '—'}</TableCell>
                          <TableCell><Chip label={m.statusLabel} size="small" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {viewTab === 5 && viewEdition.milestones.length === 0 && <Typography color="text.secondary">Sin hitos</Typography>}
              {viewTab === 5 && viewEdition.milestones.length > 0 && (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Fecha</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {viewEdition.milestones.map(m => (
                        <TableRow key={m.id}>
                          <TableCell>{m.name}</TableCell>
                          <TableCell>{formatDate(m.date)}</TableCell>
                          <TableCell><Chip label={m.typeLabel} size="small" /></TableCell>
                          <TableCell><Chip label={m.statusLabel} size="small" /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseView}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar edición</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas eliminar <strong>{deleteTarget?.name}</strong>?
            Esta acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteOpen(false)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
