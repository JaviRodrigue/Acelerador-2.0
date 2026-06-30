import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Card, CardContent, IconButton, Menu, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, CircularProgress,
} from '@mui/material';
import { Add, MoreVert } from '@mui/icons-material';
import type { Edition, EditionStatus, CreateEditionDto } from '../types/edition';
import { getEditions, createEdition } from '../api/editions.service';
import { getApiError } from '../api/auth.service';

const STATUS_CFG: Record<EditionStatus, { label: string; color: 'default' | 'primary' | 'info' | 'warning' | 'success' }> = {
  planificacion: { label: 'Planificación', color: 'default' },
  convocatoria:   { label: 'Convocatoria', color: 'info' },
  equipos:        { label: 'Equipos', color: 'primary' },
  ejecucion:      { label: 'Ejecución', color: 'primary' },
  evaluacion:     { label: 'Evaluación', color: 'warning' },
  cierre:         { label: 'Cierre', color: 'success' },
};

// ponytail: no date library
function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

const EMPTY_FORM = { name: '', description: '', startDate: '', endDate: '', status: '' as EditionStatus | '' };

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

  useEffect(() => {
    setLoading(true);
    setError('');
    getEditions()
      .then(setEditions)
      .catch(e => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  // ponytail: client-side filter, no debounce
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

  // ponytail: derive years from data
  const years = useMemo(() => {
    const set = new Set(editions.map(e => new Date(e.startDate).getFullYear().toString()));
    return [...set].sort();
  }, [editions]);

  const handleCreate = async () => {
    if (!form.name || !form.startDate || !form.endDate || !form.status) return;
    setSubmitting(true);
    try {
      await createEdition(form as CreateEditionDto);
      setDialogOpen(false);
      setForm(EMPTY_FORM);
      // ponytail: refetch all instead of optimistic update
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold">Ediciones</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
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
          sx={{ minWidth: 240 }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Estado</InputLabel>
          <Select value={filterStatus} label="Estado" onChange={e => setFilterStatus(e.target.value)}>
            <MenuItem value="">Todos</MenuItem>
            {(Object.entries(STATUS_CFG) as [EditionStatus, typeof STATUS_CFG[EditionStatus]][]).map(([key, cfg]) => (
              <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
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
        {filtered.map(edition => (
          <Card key={edition.id} sx={{ display: 'flex', alignItems: 'center', p: 2 }}>
            <CardContent sx={{ flex: 1, py: 0 }}>
              <Typography variant="h6" fontWeight={600}>{edition.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Inicio: {formatDate(edition.startDate)} · Fin: {formatDate(edition.endDate)} · Equipos: {edition.teamsCount}
              </Typography>
            </CardContent>
            <Chip
              label={STATUS_CFG[edition.status].label}
              color={STATUS_CFG[edition.status].color}
              size="small"
              sx={{ mr: 1 }}
            />
            <IconButton onClick={e => { setMenuAnchor(e.currentTarget); setMenuEdition(edition); }}>
              <MoreVert />
            </IconButton>
          </Card>
        ))}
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
        <MenuItem onClick={() => setMenuAnchor(null)}>Ver</MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>Editar</MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>Duplicar</MenuItem>
        <MenuItem onClick={() => setMenuAnchor(null)}>Archivar</MenuItem>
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
              InputLabelProps={{ shrink: true }}
              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
            />
            <TextField
              label="Fecha fin"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={form.endDate}
              onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
            />
            <FormControl fullWidth>
              <InputLabel>Estado inicial</InputLabel>
              <Select
                value={form.status}
                label="Estado inicial"
                onChange={e => setForm(f => ({ ...f, status: e.target.value as EditionStatus }))}
              >
                {(Object.entries(STATUS_CFG) as [EditionStatus, typeof STATUS_CFG[EditionStatus]][]).map(([key, cfg]) => (
                  <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreate} disabled={submitting || !form.name || !form.status}>
            {submitting ? 'Creando...' : 'Crear edición'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
