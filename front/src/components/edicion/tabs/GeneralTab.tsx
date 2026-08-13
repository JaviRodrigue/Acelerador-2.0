import React, { useState, useEffect } from 'react';
import {
  Box, Paper, Typography, TextField, Button, Alert, Grid,
} from '@mui/material';
import { Lock, Save } from '@mui/icons-material';
import type { EditionDetail, UpdateEditionDto } from '../../../types/edition';

interface GeneralTabProps {
  edition: EditionDetail;
  isReadOnly: boolean;
  onSaveEdition: (dto: UpdateEditionDto) => Promise<void>;
}

export default function GeneralTab({
  edition,
  isReadOnly,
  onSaveEdition,
}: GeneralTabProps) {
  const [form, setForm] = useState({
    name: edition.name,
    description: edition.description ?? '',
    startDate: edition.startDate.slice(0, 10),
    endDate: edition.endDate.slice(0, 10),
  });
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setForm({
      name: edition.name,
      description: edition.description ?? '',
      startDate: edition.startDate.slice(0, 10),
      endDate: edition.endDate.slice(0, 10),
    });
  }, [edition]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || !form.name || !form.startDate || !form.endDate) return;

    const today = new Date().toISOString().slice(0, 10);
    if (form.endDate < today) {
      setErrorMsg('La fecha de finalización no puede ser anterior a la fecha actual.');
      return;
    }
    if (form.endDate < form.startDate) {
      setErrorMsg('La fecha de finalización no puede ser anterior a la fecha de inicio.');
      return;
    }

    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await onSaveEdition({
        name: form.name,
        description: form.description || undefined,
        startDate: form.startDate,
        endDate: form.endDate,
      });
      setSuccessMsg('Datos guardados correctamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
          Datos Generales de la Edición
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configuración principal de la edición. Solo modificable durante la fase de Planificación.
        </Typography>
      </Box>

      {isReadOnly && (
        <Alert
          severity="info"
          icon={<Lock />}
          sx={{ mb: 3, border: '1px solid #93C5FD', bgcolor: '#EFF6FF' }}
        >
          <strong>Campos Congelados:</strong> La edición se encuentra en la fase de{' '}
          <strong>{edition.statusLabel}</strong>. Los datos generales no pueden modificarse una vez iniciada la convocatoria.
        </Alert>
      )}

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMsg('')}>
          {errorMsg}
        </Alert>
      )}

      {successMsg && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMsg('')}>
          {successMsg}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2.5}>
          <Grid item xs={12}>
            <TextField
              label="Nombre de la Edición"
              fullWidth
              required
              disabled={isReadOnly}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej. Acelerador 2026 - Edición Invierno"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              disabled={isReadOnly}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Breve descripción de los objetivos y alcance de esta edición..."
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Fecha de Inicio"
              type="date"
              fullWidth
              required
              disabled={isReadOnly}
              InputLabelProps={{ shrink: true }}
              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              label="Fecha de Finalización"
              type="date"
              fullWidth
              required
              disabled={isReadOnly}
              InputLabelProps={{ shrink: true }}
              value={form.endDate}
              onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
            />
          </Grid>

          {!isReadOnly && (
            <Grid item xs={12} sx={{ mt: 1 }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={<Save />}
                disabled={saving || !form.name || !form.startDate || !form.endDate}
                sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </Grid>
          )}
        </Grid>
      </form>
    </Paper>
  );
}
