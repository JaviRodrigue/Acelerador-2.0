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
  CircularProgress,
  Alert,
  IconButton,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import { getEvaluations } from '../api/evaluations.service';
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

  const [viewObservationOpen, setViewObservationOpen] = useState(false);
  const [selectedObservation, setSelectedObservation] = useState('');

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

  const handleViewObservation = (obs: string) => {
    setSelectedObservation(obs);
    setViewObservationOpen(true);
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
                      ev.observations.length > 50 ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2">
                            {ev.observations.substring(0, 50)}...
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleViewObservation(ev.observations)}
                            title="Ver más"
                            sx={{ color: '#64748B' }}
                          >
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Box>
                      ) : (
                        <Typography variant="body2">{ev.observations}</Typography>
                      )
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

      {/* View Observation Dialog */}
      <Dialog
        open={viewObservationOpen}
        onClose={() => setViewObservationOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Observaciones de Evaluación</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {selectedObservation}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewObservationOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
