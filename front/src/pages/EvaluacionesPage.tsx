import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
} from '@mui/material';
import { createEvaluation, getEvaluations } from '../api/evaluations.service';
import { EvaluationResult } from '../types/evaluation';
import type { EvaluationResponse } from '../types/evaluation';
import { getProjects } from '../api/projects.service';
import type { Project } from '../types/project';
import { getApiError } from '../api/auth.service';
import { getCurrentEdition } from '../api/editions.service';

export default function EvaluacionesPage() {
  const [evaluations, setEvaluations] = useState<EvaluationResponse[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<{
    projectId: string;
    result: EvaluationResult;
    observations: string;
  }>({
    projectId: '',
    result: EvaluationResult.APPROVED,
    observations: '',
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [evalsData, projectsData, currentEdition] = await Promise.all([
        getEvaluations(),
        getProjects(),
        getCurrentEdition().catch(() => null),
      ]);
      setEvaluations(evalsData);
      setProjects(projectsData);
      setIsClosing(currentEdition?.status === 'CLOSING');
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = () => {
    setForm({
      projectId: '',
      result: EvaluationResult.APPROVED,
      observations: '',
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (!submitting) {
      setDialogOpen(false);
      setFormError(null);
    }
  };

  const handleSubmit = async () => {
    if (!form.projectId) {
      setFormError('Por favor selecciona un proyecto');
      return;
    }
    if (!form.result) {
      setFormError('Por favor selecciona un resultado');
      return;
    }

    const selectedProject = projects.find((p) => p.id === form.projectId);
    if (!selectedProject) {
      setFormError('Proyecto no encontrado');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await createEvaluation({
        projectId: form.projectId,
        editionId: selectedProject.editionId,
        result: form.result,
        observations: form.observations || undefined,
      });
      setDialogOpen(false);
      await fetchData();
    } catch (e) {
      setFormError(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  const getChipColor = (
    result: EvaluationResult,
  ): 'success' | 'error' | 'warning' | 'default' => {
    switch (result) {
      case EvaluationResult.APPROVED:
        return 'success';
      case EvaluationResult.REJECTED:
        return 'error';
      case EvaluationResult.OUTSTANDING:
        return 'warning';
      case EvaluationResult.PENDING:
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 1 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            Evaluaciones de proyectos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registra y consulta las evaluaciones asignadas a los proyectos de cada edición.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          disabled={!isClosing}
          onClick={handleOpenDialog}
          sx={{ borderRadius: 2 }}
        >
          Nueva evaluación
        </Button>
      </Box>

      {/* Main Content */}
      {!isClosing && !loading && (
        <Alert severity="info" sx={{ mb: 3 }}>
          La evaluación de proyectos solo está disponible en la fase de evaluación/cierre.
        </Alert>
      )}
      {loading ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : evaluations.length === 0 ? (
        <Alert severity="info" sx={{ mb: 3 }}>
          No hay evaluaciones registradas
        </Alert>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: 2,
            border: '1px solid #E2E8F0',
            boxShadow: 'none',
          }}
        >
          <Table>
            <TableHead sx={{ backgroundColor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Proyecto</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Edición</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Resultado</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Observaciones</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Evaluador</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Fecha</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {evaluations.map((ev) => (
                <TableRow key={ev.id} hover>
                  <TableCell>{ev.projectTitle || ev.projectId}</TableCell>
                  <TableCell>{ev.editionName || ev.editionId}</TableCell>
                  <TableCell>
                    <Chip
                      label={ev.resultLabel || ev.result}
                      color={getChipColor(ev.result)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {ev.observations ? (
                      <Typography variant="body2">{ev.observations}</Typography>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Sin observaciones
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{ev.evaluatorName || ev.evaluatorId}</TableCell>
                  <TableCell>
                    {ev.createdAt
                      ? new Date(ev.createdAt).toLocaleDateString()
                      : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Evaluation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Evaluar proyecto</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            <FormControl fullWidth required>
              <InputLabel id="select-project-label">Proyecto</InputLabel>
              <Select
                labelId="select-project-label"
                label="Proyecto"
                value={form.projectId}
                onChange={(e) =>
                  setForm({ ...form, projectId: e.target.value })
                }
              >
                {projects.map((proj) => (
                  <MenuItem key={proj.id} value={proj.id}>
                    {proj.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth required>
              <InputLabel id="select-result-label">Resultado</InputLabel>
              <Select
                labelId="select-result-label"
                label="Resultado"
                value={form.result}
                onChange={(e) =>
                  setForm({
                    ...form,
                    result: e.target.value as EvaluationResult,
                  })
                }
              >
                <MenuItem value={EvaluationResult.APPROVED}>Aprobado</MenuItem>
                <MenuItem value={EvaluationResult.REJECTED}>Rechazado</MenuItem>
                <MenuItem value={EvaluationResult.OUTSTANDING}>
                  Destacado
                </MenuItem>
                <MenuItem value={EvaluationResult.PENDING}>Pendiente</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Observaciones"
              multiline
              rows={3}
              fullWidth
              value={form.observations}
              onChange={(e) =>
                setForm({ ...form, observations: e.target.value })
              }
              placeholder="Escribe comentarios u observaciones sobre la evaluación..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog} disabled={submitting}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? <CircularProgress size={24} /> : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
