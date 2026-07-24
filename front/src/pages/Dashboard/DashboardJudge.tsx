import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, 
  TableRow, Chip, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import MetricCard from '../../components/MetricCard';
import CertificatesList from '../../components/Perfil/CertificatesList';
import { getEvaluations, createEvaluation } from '../../api/evaluations.service';
import { getProjects } from '../../api/projects.service';
import { getDashboardData } from '../../api/dashboard.service';
import type { EvaluationResponse, CreateEvaluationDto } from '../../types/evaluation';
import type { Project } from '../../types/project';
import type { EditionDetail } from '../../types/edition';

export default function DashboardJudge() {
  const [judgeEvaluations, setJudgeEvaluations] = useState<EvaluationResponse[]>([]);
  const [judgeProjects, setJudgeProjects] = useState<Project[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [openModal, setOpenModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [observations, setObservations] = useState('');
  const [result, setResult] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([getEvaluations(), getProjects(), getDashboardData()])
      .then(([evals, projs, dash]) => {
        setJudgeEvaluations(evals);
        setJudgeProjects(projs);
        setDetail(dash.currentEditionDetail);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleOpenModal = (p: Project) => {
    setSelectedProject(p);
    setObservations('');
    setResult('');
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    if (!submitting) {
      setOpenModal(false);
      setSelectedProject(null);
    }
  };

  const handleSubmitEvaluation = async () => {
    if (!selectedProject || !result) return;
    setSubmitting(true);
    try {
      const dto: CreateEvaluationDto = {
        projectId: selectedProject.id,
        editionId: detail?.id || selectedProject.editionId || '',
        observations,
        result: result as any,
      };
      const newEval = await createEvaluation(dto);
      setJudgeEvaluations([...judgeEvaluations, newEval]);
      setOpenModal(false);
    } catch (error) {
      console.error(error);
      alert('Error al guardar la evaluación');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  const isClosing = detail?.status === 'CLOSING';

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>
            Panel del Jurado
          </Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>
            Bienvenido. Desde acá podés ver los proyectos a evaluar y tus evaluaciones registradas.
          </Typography>
        </Box>
      </Box>

      {isClosing && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#e8eaf6', color: '#1a237e', display: 'flex', alignItems: 'center', borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            📢 La edición actual se encuentra en etapa de "Evaluación / Cierre". Por favor, asegúrate de ingresar tus devoluciones finales.
          </Typography>
        </Paper>
      )}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="Proyectos disponibles" value={judgeProjects.length} footer="Para evaluar" />
        <MetricCard label="Evaluaciones realizadas" value={judgeEvaluations.length} footer="Por vos" />
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>
          Proyectos para Evaluación
        </Typography>
        {judgeProjects.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay proyectos disponibles en este momento.</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Proyecto</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Edición</TableCell>
                  <TableCell align="center">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {judgeProjects.map((p) => {
                  const alreadyEvaluated = judgeEvaluations.some((e) => e.projectId === p.id);
                  const STATUS_LABELS: Record<string, string> = {
                    AVAILABLE: 'Disponible',
                    ASSIGNED: 'Asignado',
                    IN_DEVELOPMENT: 'En desarrollo',
                    PRESENTED: 'Presentado',
                    FINISHED: 'Finalizado',
                  };
                  return (
                    <TableRow key={p.id}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {p.title}
                        {p.description && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {p.description.length > 80 ? p.description.substring(0, 80) + '...' : p.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label={STATUS_LABELS[p.status] ?? p.status} size="small" color={p.status === 'FINISHED' || p.status === 'PRESENTED' ? 'success' : 'default'} />
                      </TableCell>
                      <TableCell>{p.editionName ?? '—'}</TableCell>
                      <TableCell align="center">
                        {alreadyEvaluated ? (
                          <Chip label="Evaluado" size="small" color="success" />
                        ) : (
                          <Button size="small" variant="outlined" sx={{ borderColor: '#6366F1', color: '#6366F1' }} onClick={() => handleOpenModal(p)}>
                            Evaluar
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Certificaciones */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>
          Certificaciones y Diplomas
        </Typography>
        <CertificatesList />
      </Paper>

      {/* Evaluation Modal */}
      <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle>Evaluar Proyecto</DialogTitle>
        <DialogContent dividers>
          {selectedProject && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, py: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{selectedProject.title}</Typography>
              
              <FormControl fullWidth size="small">
                <InputLabel>Resultado de la evaluación</InputLabel>
                <Select
                  value={result}
                  label="Resultado de la evaluación"
                  onChange={(e) => setResult(e.target.value)}
                >
                  <MenuItem value="PENDING">Pendiente</MenuItem>
                  <MenuItem value="APPROVED">Aprobado</MenuItem>
                  <MenuItem value="REJECTED">Rechazado</MenuItem>
                  <MenuItem value="OUTSTANDING">Sobresaliente</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Observaciones Cualitativas"
                multiline
                rows={4}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Escribe aquí tus observaciones y feedback para el equipo..."
                fullWidth
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal} disabled={submitting}>Cancelar</Button>
          <Button onClick={handleSubmitEvaluation} variant="contained" disabled={!result || submitting}>
            {submitting ? <CircularProgress size={24} /> : 'Guardar Evaluación'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
