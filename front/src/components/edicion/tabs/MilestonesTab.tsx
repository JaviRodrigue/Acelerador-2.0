import { useState } from 'react';
import {
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Alert,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import type { MilestoneSummary } from '../../../types/edition';
import { createMilestone, updateMilestone, deleteMilestone } from '../../../api/milestones.service';

const MILESTONE_TYPE_CFG: Record<string, { label: string; bg: string; color: string }> = {
  REFERENCE:   { label: 'Hito Referencia', bg: '#EDE9FE', color: '#6D28D9' },
  DELIVERABLE: { label: 'Entrega Esperada', bg: '#DCFCE7', color: '#16A34A' },
};

const MILESTONE_STATUS_CFG: Record<string, { label: string; bg: string; color: string }> = {
  PENDING:   { label: 'Pendiente',  bg: '#FEF3C7', color: '#D97706' },
  COMPLETED: { label: 'Completado', bg: '#DCFCE7', color: '#16A34A' },
};

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

interface MilestonesTabProps {
  editionId: string;
  milestones: MilestoneSummary[];
  canManage: boolean;
  onRefreshMilestones: () => Promise<void>;
  editionStartDate: string;
  editionEndDate: string;
}

export default function MilestonesTab({
  editionId,
  milestones,
  canManage,
  onRefreshMilestones,
  editionStartDate,
  editionEndDate,
}: MilestonesTabProps) {
  const [dialogOpen, setDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingMil, setEditingMil] = useState<MilestoneSummary | null>(null);
  const [form, setForm] = useState({ name: '', description: '', date: '', type: 'REFERENCE' });
  const [status, setStatus] = useState<'PENDING' | 'COMPLETED'>('PENDING');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MilestoneSummary | null>(null);

  const openCreate = () => {
    setForm({ name: '', description: '', date: '', type: 'REFERENCE' });
    setError(null);
    setDialogOpen('create');
  };

  const openEdit = (m: MilestoneSummary) => {
    setEditingMil(m);
    setForm({ name: m.name, description: m.description ?? '', date: m.date.slice(0, 10), type: m.type });
    setStatus(m.status as 'PENDING' | 'COMPLETED');
    setError(null);
    setDialogOpen('edit');
  };

  const handleSubmit = async () => {
    if (!form.name || !form.date) return;

    const today = new Date().toISOString().slice(0, 10);
    if (form.date < today) {
      setError('La fecha no puede ser en el pasado.');
      return;
    }
    if (form.date < editionStartDate || form.date > editionEndDate) {
      setError(`La fecha debe estar entre ${formatDate(editionStartDate)} y ${formatDate(editionEndDate)}.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      if (dialogOpen === 'create') {
        await createMilestone({
          name: form.name,
          description: form.description || undefined,
          date: form.date,
          type: form.type as 'REFERENCE' | 'DELIVERABLE',
          editionId,
        });
      } else if (dialogOpen === 'edit' && editingMil) {
        await updateMilestone(editingMil.id, {
          name: form.name,
          description: form.description || undefined,
          date: form.date,
          type: form.type as 'REFERENCE' | 'DELIVERABLE',
          status,
        });
      }
      setDialogOpen(null);
      setEditingMil(null);
      await onRefreshMilestones();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMilestone(deleteTarget.id);
      setDeleteTarget(null);
      await onRefreshMilestones();
    } catch (e) {
      // handled
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Hitos y Entregables del Programa
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Fechas de referencia visual para orientar el avance de los equipos (sin dependencias estrictas de bloqueo).
          </Typography>
        </Box>
        {canManage && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreate}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Nuevo Hito
          </Button>
        )}
      </Box>

      {milestones.length === 0 ? (
        <Alert severity="info">
          No hay hitos ni entregables configurados para esta edición.
        </Alert>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Descripción</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fecha Límite</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                {canManage && <TableCell sx={{ fontWeight: 700 }}>Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {milestones.map(m => {
                const typeCfg = MILESTONE_TYPE_CFG[m.type] ?? MILESTONE_TYPE_CFG.REFERENCE;
                const statusCfg = MILESTONE_STATUS_CFG[m.status] ?? MILESTONE_STATUS_CFG.PENDING;
                return (
                  <TableRow key={m.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{m.name}</TableCell>
                    <TableCell sx={{ color: '#475569', maxWidth: 260 }}>{m.description || '—'}</TableCell>
                    <TableCell>{formatDate(m.date)}</TableCell>
                    <TableCell>
                      <Chip label={typeCfg.label} size="small" sx={{ bgcolor: typeCfg.bg, color: typeCfg.color, fontWeight: 600 }} />
                    </TableCell>
                    <TableCell>
                      <Chip label={statusCfg.label} size="small" sx={{ bgcolor: statusCfg.bg, color: statusCfg.color, fontWeight: 600 }} />
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <IconButton size="small" onClick={() => openEdit(m)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(m)}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialogo Crear/Editar Hito */}
      <Dialog open={dialogOpen !== null} onClose={() => setDialogOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{dialogOpen === 'create' ? 'Nuevo Hito' : 'Editar Hito'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {error && <Alert severity="error" sx={{ py: 0 }}>{error}</Alert>}
            <TextField
              label="Nombre del Hito"
              fullWidth
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={2}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            <DatePicker
              label="Fecha"
              value={form.date ? dayjs(form.date) : null}
              onChange={(val) => setForm(f => ({ ...f, date: val ? val.format('YYYY-MM-DD') : '' }))}
              minDate={editionStartDate ? dayjs(editionStartDate) : undefined}
              maxDate={editionEndDate ? dayjs(editionEndDate) : undefined}
              slotProps={{ textField: { fullWidth: true, required: true } }}
            />
            <FormControl fullWidth>
              <InputLabel>Tipo de Hito</InputLabel>
              <Select
                value={form.type}
                label="Tipo de Hito"
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              >
                <MenuItem value="REFERENCE">Hito de Referencia Visual</MenuItem>
                <MenuItem value="DELIVERABLE">Entrega de Proyecto Esperada</MenuItem>
              </Select>
            </FormControl>
            {dialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={status}
                  label="Estado"
                  onChange={e => setStatus(e.target.value as 'PENDING' | 'COMPLETED')}
                >
                  <MenuItem value="PENDING">Pendiente</MenuItem>
                  <MenuItem value="COMPLETED">Completado</MenuItem>
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={submitting || !form.name || !form.date}>
            {submitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Eliminar */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar Hito</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de eliminar el hito <strong>{deleteTarget?.name}</strong>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
