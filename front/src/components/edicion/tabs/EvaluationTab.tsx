import React from 'react';
import {
  Box, Paper, Typography, Alert, Grid, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import {
  AssessmentOutlined, GroupOutlined, StarBorder, SchoolOutlined,
  BusinessCenterOutlined,
} from '@mui/icons-material';
import type { EditionDetail, MilestoneSummary } from '../../../types/edition';
import type { Team } from '../../../types/team';
import type { EditionParticipant } from '../../../types/participant';
import type { EditionMentor } from '../../../types/mentor';
import type { Project } from '../../../types/project';

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

interface EvaluationTabProps {
  edition: EditionDetail;
  teams: Team[];
  projects: Project[];
  participants: EditionParticipant[];
  mentors: EditionMentor[];
  milestones: MilestoneSummary[];
  isClosing: boolean;
  isFinished: boolean;
  isReadOnly: boolean;
}

export default function EvaluationTab({
  edition,
  teams,
  projects,
  participants,
  mentors,
  milestones,
  isClosing,
  isFinished,
  isReadOnly,
}: EvaluationTabProps) {
  const approvedParticipants = participants.filter(p => p.status === 'APPROVED' || p.status === 'ASSIGNED' || p.status === 'ACTIVE');
  const approvedMentors = mentors.filter(m => m.status === 'APPROVED' || m.status === 'ASSIGNED' || m.status === 'ACTIVE');
  const completedMilestones = milestones.filter(m => m.status === 'COMPLETED');
  const activeTeams = teams.filter(t => t.status === 'ACTIVE' || t.status === 'FINISHED');

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
          Evaluación y Cierre de la Edición
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isFinished
            ? 'Edición finalizada. Acceda a los resultados consolidados y emisión de diplomas.'
            : isClosing
              ? 'Fase de evaluación por Jurados y Veedores externos.'
              : 'Vista informativa del estado consolidado de la edición.'}
        </Typography>
      </Box>

      {isReadOnly && (
        <Alert severity="info" sx={{ mb: 3 }}>
          La edición se encuentra en modo consulta. No es posible realizar modificaciones en esta fase.
        </Alert>
      )}

      {/* Dashboard de Resumen Consolidado */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid #E2E8F0', borderRadius: 2, bgcolor: '#F8FAFC' }}>
            <GroupOutlined sx={{ fontSize: 32, color: '#6366F1', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
              {approvedParticipants.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Participantes Aprobados
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid #E2E8F0', borderRadius: 2, bgcolor: '#F8FAFC' }}>
            <StarBorder sx={{ fontSize: 32, color: '#F59E0B', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
              {approvedMentors.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Mentores Aprobados
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid #E2E8F0', borderRadius: 2, bgcolor: '#F8FAFC' }}>
            <AssessmentOutlined sx={{ fontSize: 32, color: '#10B981', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
              {activeTeams.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Equipos Activos / Finalizados
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid #E2E8F0', borderRadius: 2, bgcolor: '#F8FAFC' }}>
            <SchoolOutlined sx={{ fontSize: 32, color: '#8B5CF6', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
              {completedMilestones.length}/{milestones.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Hitos Completados
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Equipos con sus Proyectos */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
          Equipos y Proyectos
        </Typography>
        {teams.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay equipos conformados.</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#F8FAFC' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Equipo</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Proyecto Asignado</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Participantes</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Mentores</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teams.map(t => (
                  <TableRow key={t.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{t.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={t.status === 'FORMING' ? 'Formándose' : t.status === 'ACTIVE' ? 'Activo' : t.status === 'WITH_ALERTS' ? 'Con alertas' : 'Finalizado'}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          bgcolor: t.status === 'ACTIVE' ? '#DCFCE7' : t.status === 'WITH_ALERTS' ? '#FEE2E2' : '#F1F5F9',
                          color: t.status === 'ACTIVE' ? '#16A34A' : t.status === 'WITH_ALERTS' ? '#DC2626' : '#475569',
                        }}
                      />
                    </TableCell>
                    <TableCell>{t.project?.title ?? '—'}</TableCell>
                    <TableCell>{t.participantCount ?? '-'}</TableCell>
                    <TableCell>{t.mentorCount ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Acciones disponibles según fase */}
      {(isClosing || isFinished) && (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>
            Acciones Disponibles en esta Fase
          </Typography>
          <Grid container spacing={2}>
            {isFinished && (
              <>
                <Grid item xs={12} sm={6}>
                  <Paper
                    sx={{
                      p: 2.5,
                      border: '1px solid #DCFCE7',
                      borderRadius: 2,
                      bgcolor: '#F0FDF4',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#DCFCE7' },
                    }}
                  >
                    <SchoolOutlined sx={{ fontSize: 40, color: '#16A34A' }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700, color: '#166534' }}>
                        Emisión de Diplomas
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#15803D' }}>
                        Habilitar diplomas para participantes, mentores y jurados.
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Paper
                    sx={{
                      p: 2.5,
                      border: '1px solid #DBEAFE',
                      borderRadius: 2,
                      bgcolor: '#EFF6FF',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#DBEAFE' },
                    }}
                  >
                    <BusinessCenterOutlined sx={{ fontSize: 40, color: '#2563EB' }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700, color: '#1E40AF' }}>
                        Base de Talento
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#1D4ED8' }}>
                        Visibilidad para empresas externas del historial de alumnos.
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              </>
            )}
            {isClosing && (
              <Grid item xs={12}>
                <Alert severity="info">
                  <strong>Evaluación en curso:</strong> Jurados y Veedores externos pueden visualizar los proyectos y cargar sus observaciones finales. Una vez consolidadas las evaluaciones, presione "Finalizar Edición" en el stepper superior.
                </Alert>
              </Grid>
            )}
          </Grid>
        </Box>
      )}
    </Paper>
  );
}
