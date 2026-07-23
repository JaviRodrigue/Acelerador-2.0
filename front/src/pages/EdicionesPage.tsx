import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Card, CardContent, IconButton, Menu, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, CircularProgress,
} from '@mui/material';
import { Add, MoreVert, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import type { EditionInfo, EditionHistoryItem, EditionDetail, EditionStatus, UpdateEditionDto } from '../types/edition';
<<<<<<< HEAD
import { createEdition, getEdition, updateEdition, updateEditionStatus, deleteEdition, getCurrentEdition, getEditionHistory } from '../api/editions.service';
=======
import { createEdition, getEdition, updateEdition, deleteEdition, getCurrentEdition, getEditionHistory, updateEditionStatus } from '../api/editions.service';
>>>>>>> frontend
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
  const navigate = useNavigate();
  const [items, setItems] = useState<EditionHistoryItem[]>([]);
  const [currentEdition, setCurrentEdition] = useState<EditionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuEdition, setMenuEdition] = useState<EditionHistoryItem | null>(null);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingEdition, setEditingEdition] = useState<EditionDetail | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editStatus, setEditStatus] = useState<EditionStatus | ''>('');

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EditionHistoryItem | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 10;

  const loadPage = async (p: number) => {
    try {
      setError('');
      const result = await getEditionHistory(p, limit);
      setItems(result.data);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  useEffect(() => {
    setLoading(true);
    setError('');

    Promise.all([
      getEditionHistory(1, limit),
      getCurrentEdition().catch(() => null),
    ])
      .then(([result, current]) => {
        setItems(result.data);
        setTotalPages(result.totalPages);
        setPage(result.page);
        setCurrentEdition(current);
      })
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = items;
    if (currentEdition) {
      list = list.filter(e => e.id !== currentEdition.id);
    }
    return list.filter(e => {
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterStatus && e.status !== filterStatus) return false;
      if (filterYear) {
        const year = new Date(e.startDate).getFullYear().toString();
        if (year !== filterYear) return false;
      }
      return true;
    });
  }, [items, search, filterStatus, filterYear, currentEdition]);

  const years = useMemo(() => {
    const set = new Set(items.map(e => new Date(e.startDate).getFullYear().toString()));
    return [...set].sort();
  }, [items]);

  const handleCreate = async () => {
    if (!form.name || !form.startDate || !form.endDate) return;
    setSubmitting(true);
    try {
      await createEdition(form);
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      const [result, current] = await Promise.all([
        getEditionHistory(1, limit),
        getCurrentEdition().catch(() => null),
      ]);
      setItems(result.data);
      setTotalPages(result.totalPages);
      setPage(result.page);
      setCurrentEdition(current);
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

  const handleView = (id: string) => {
    setMenuAnchor(null);
    navigate(`/ediciones/${id}`);
  };

  const handleOpenEdit = async (item: EditionHistoryItem) => {
    setMenuAnchor(null);
    try {
      const edition = await getEdition(item.id);
      setEditingEdition(edition);
      setEditForm({
        name: edition.name,
        description: edition.description ?? '',
        startDate: edition.startDate.slice(0, 10),
        endDate: edition.endDate.slice(0, 10),
      });
      setEditStatus(edition.status);
      setEditDialogOpen(true);
    } catch (e) {
      setError(getApiError(e));
    }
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
      await updateEdition(editingEdition.id, dto);
      if (editStatus && editStatus !== editingEdition.status) {
        await updateEditionStatus(editingEdition.id, editStatus as EditionStatus);
      }
      setEditDialogOpen(false);
      setEditingEdition(null);
      const [result, current] = await Promise.all([
        getEditionHistory(page, limit),
        getCurrentEdition().catch(() => null),
      ]);
      setItems(result.data);
      setTotalPages(result.totalPages);
      setCurrentEdition(current);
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
      await updateEditionStatus(menuEdition.id, 'ARCHIVED');
      const [result, current] = await Promise.all([
        getEditionHistory(page, limit),
        getCurrentEdition().catch(() => null),
      ]);
      setItems(result.data);
      setTotalPages(result.totalPages);
      setCurrentEdition(current);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleDeleteClick = (item: EditionHistoryItem) => {
    setMenuAnchor(null);
    setDeleteTarget(item);
    setConfirmDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEdition(deleteTarget.id);
      setConfirmDeleteOpen(false);
      setDeleteTarget(null);
      const [result, current] = await Promise.all([
        getEditionHistory(page, limit),
        getCurrentEdition().catch(() => null),
      ]);
      setItems(result.data);
      setTotalPages(result.totalPages);
      setCurrentEdition(current);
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

      {currentEdition && (
        <Card
          onClick={() => navigate(`/ediciones/${currentEdition.id}`)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            p: 2,
            mb: 3,
            borderRadius: 2,
            border: '2px solid #6D28D9',
            bgcolor: '#EDE9FE',
            cursor: 'pointer',
          }}
        >
          <CardContent sx={{ flex: 1, py: 0 }}>
            <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1.1rem' }}>
              {currentEdition.name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#475569', mt: 0.5 }}>
              Inicio: {formatDate(currentEdition.startDate)} · Fin: {formatDate(currentEdition.endDate)}
            </Typography>
          </CardContent>
          <Chip
            label={currentEdition.statusLabel}
            size="small"
            sx={{ bgcolor: '#6D28D9', color: '#fff', fontWeight: 600, mr: 1 }}
          />
        </Card>
      )}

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

      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0F172A', mb: 2 }}>
        Historial
      </Typography>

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
                  Inicio: {formatDate(edition.startDate)}
                  {edition.totalTeams !== undefined && ` · Equipos: ${edition.totalTeams}`}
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

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
          <IconButton
            disabled={page <= 1}
            onClick={() => loadPage(page - 1)}
          >
            <ChevronLeft />
          </IconButton>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Página {page} de {totalPages}
          </Typography>
          <IconButton
            disabled={page >= totalPages}
            onClick={() => loadPage(page + 1)}
          >
            <ChevronRight />
          </IconButton>
        </Box>
      )}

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
              required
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
              required

              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <TextField
              label="Fecha fin"
              type="date"
              fullWidth
              required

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

              value={editForm.startDate}
              onChange={e => setEditForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <TextField
              label="Fecha fin"
              type="date"
              fullWidth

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