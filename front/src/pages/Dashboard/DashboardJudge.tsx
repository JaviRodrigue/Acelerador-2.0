import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Button, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, FormControl, InputLabel, Select, MenuItem, Tooltip, IconButton, Avatar, Divider
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import MetricCard from '../../components/MetricCard';
import CertificatesList from '../../components/Perfil/CertificatesList';
import { getEvaluations, createEvaluation } from '../../api/evaluations.service';
import { getProjects } from '../../api/projects.service';
import { getDashboardData } from '../../api/dashboard.service';
import { getTeam } from '../../api/teams.service';
import type { EvaluationResponse, CreateEvaluationDto } from '../../types/evaluation';
import type { Project } from '../../types/project';
import type { EditionDetail } from '../../types/edition';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../../types/participant';
import type { ParticipantStatus } from '../../types/participant';

interface TeamDetailResponse {
  id: string;
  name: string;
  status: string;
  project?: { id: string; title: string; description: string | null; status: string } | null;
  participants: {
    id: string;
    participant: {
      id: string;
      status: string;
      user: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null };
    };
  }[];
  mentors: {
    id: string;
    mentor: {
      id: string;
      user: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null };
    };
  }[];
}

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

  // Team detail modal state
  const [teamDetailOpen, setTeamDetailOpen] = useState(false);
  const [teamDetail, setTeamDetail] = useState<TeamDetailResponse | null>(null);
  const [teamDetailLoading, setTeamDetailLoading] = useState(false);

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

  const handleOpenTeamDetail = async (teamId: string) => {
    setTeamDetailLoading(true);
    setTeamDetailOpen(true);
    try {
      const data = await getTeam(teamId);
      setTeamDetail(data as unknown as TeamDetailResponse);
    } catch {
      setTeamDetail(null);
    } finally {
      setTeamDetailLoading(false);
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
      await createEvaluation(dto);
      const updatedProjects = await getProjects();
      setJudgeProjects(updatedProjects);
      setJudgeEvaluations(await getEvaluations());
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
        <MetricCard label="Proyectos disponibles" value={judgeProjects.filter(p => p.status === 'PRESENTED').length} footer="Para evaluar" />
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
                  <TableCell>Equipo</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Edición</TableCell>
                  <TableCell align="center">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {judgeProjects.filter(p => p.status === 'PRESENTED').map((p) => {
                  const alreadyEvaluated = judgeEvaluations.some((e) => e.projectId === p.id);
                  const STATUS_LABELS: Record<string, string> = {
                    AVAILABLE: 'Disponible',
                    ASSIGNED: 'Asignado',
                    IN_DEVELOPMENT: 'En desarrollo',
                    PRESENTED: 'Presentado',
                    FINISHED: 'Finalizado',
                    REJECTED: 'Desaprobado',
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
                        {(p.teamName || p.team?.name) ? (
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.teamName || p.team?.name}</Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>Sin equipo</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip label={STATUS_LABELS[p.status] ?? p.status} size="small" color={p.status === 'FINISHED' ? 'success' : p.status === 'REJECTED' ? 'error' : 'primary'} />
                      </TableCell>
                      <TableCell>{p.editionName ?? '—'}</TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          {(p.teamId || p.team?.id) && (
                            <Tooltip title="Ver información del equipo">
                              <IconButton size="small" onClick={() => handleOpenTeamDetail((p.teamId || p.team?.id)!)} sx={{ color: '#6366F1' }}>
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {alreadyEvaluated ? (
                            <Chip label="Evaluado" size="small" color="success" />
                          ) : (
                            <Tooltip title={isClosing ? '' : 'Solo disponible en fase de evaluación/cierre'}>
                              <span>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  disabled={!isClosing}
                                  sx={{ borderColor: '#6366F1', color: '#6366F1' }}
                                  onClick={() => handleOpenModal(p)}
                                >
                                  Evaluar
                                </Button>
                              </span>
                            </Tooltip>
                          )}
                        </Box>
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

      {/* Team Detail Modal */}
      <Dialog open={teamDetailOpen} onClose={() => setTeamDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {teamDetail ? `Equipo: ${teamDetail.name}` : 'Detalle del Equipo'}
        </DialogTitle>
        <DialogContent dividers>
          {teamDetailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : teamDetail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 1 }}>
              {/* Participants */}
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>
                  Participantes ({teamDetail.participants.length})
                </Typography>
                {teamDetail.participants.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No hay participantes asignados.</Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {teamDetail.participants.map((tp) => {
                      const status = tp.participant?.status as ParticipantStatus | undefined;
                      const colorCfg = status ? PARTICIPANT_STATUS_COLORS[status] ?? { bg: '#F1F5F9', color: '#475569' } : { bg: '#F1F5F9', color: '#475569' };
                      return (
                        <Box key={tp.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: '#6366F1' }}>
                            {tp.participant?.user?.firstName?.[0] ?? '?'}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>
                            {tp.participant?.user?.firstName} {tp.participant?.user?.lastName}
                          </Typography>
                          {status && (
                            <Chip
                              label={PARTICIPANT_STATUS_LABELS[status] ?? status}
                              size="small"
                              sx={{ bgcolor: colorCfg.bg, color: colorCfg.color, fontWeight: 600, fontSize: 11 }}
                            />
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>

              <Divider />

              {/* Mentors */}
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>
                  Mentores ({teamDetail.mentors.length})
                </Typography>
                {teamDetail.mentors.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No hay mentores asignados.</Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {teamDetail.mentors.map((tm) => (
                      <Box key={tm.id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: '#059669' }}>
                          {tm.mentor?.user?.firstName?.[0] ?? '?'}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {tm.mentor?.user?.firstName} {tm.mentor?.user?.lastName}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
              No se pudo cargar la información del equipo.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTeamDetailOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
