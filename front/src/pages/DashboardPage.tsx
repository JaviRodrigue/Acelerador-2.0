import { useState, useEffect, useRef} from 'react';
import {
  Box, Typography, Paper, CircularProgress, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip,
} from '@mui/material';
import MetricCard from '../components/MetricCard';
import { useAuth } from '../hooks/useAuth';
import type { Edition, EditionDetail, MilestoneSummary } from '../types/edition';
import { getEdition } from '../api/editions.service';
import {
  getDashboardData, getMentorAlerts, getUserParticipation, getTeamProgress,
  type MentorAlert, type UserParticipation, type TeamProgress, type OrgItem,
} from '../api/dashboard.service';
import { getMyTeams } from '../api/teams.service';
import { type TeamMine, TEAM_STATUS_LABELS } from '../types/team';
import { PARTICIPANT_STATUS_COLORS, type ParticipantStatus } from '../types/participant';
import { getApiError } from '../api/auth.service';
import { getCurrentEdition } from '../api/editions.service';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { getEvaluations } from '../api/evaluations.service';
import type { EvaluationResponse } from '../types/evaluation';
import { getProjects } from '../api/projects.service';
import type { Project } from '../types/project';
import { PROJECT_STATUS_LABELS, type ProjectStatus } from '../types/project';

const STEPS = [
  { label: 'Planificación', key: 'PLANNED' },
  { label: 'Convocatoria', key: 'OPEN' },
  { label: 'Armado equipos', key: 'TEAMS' },
  { label: 'Ejecución', key: 'ACTIVE' },
  { label: 'Evaluación', key: 'CLOSING' },
  { label: 'Cierre', key: 'FINISHED' },
];

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'warning' | 'success'> = {
  PLANNED: 'default', OPEN: 'info', ACTIVE: 'primary', CLOSING: 'warning', FINISHED: 'success', ARCHIVED: 'default',
};

function getStepIndex(detail: EditionDetail): number {
  const m: Record<string, number> = { PLANNED: 0, OPEN: 1, ACTIVE: 3, CLOSING: 4, FINISHED: 5, ARCHIVED: 5 };
  const base = m[detail.status] ?? 0;
  if (detail.status === 'ACTIVE') {
    const tf = detail.milestones.find((ms) => ms.name === 'Formación de equipos');
    return tf?.status === 'COMPLETED' ? 3 : 2;
  }
  return base;
}

function getProgress(detail: EditionDetail): number {
  if (!detail.milestones.length) return 0;
  const done = detail.milestones.filter((m) => m.status === 'COMPLETED').length;
  return Math.round((done / detail.milestones.length) * 100);
}

function upcomingMilestones(ms: MilestoneSummary[]): MilestoneSummary[] {
  return [...ms.filter((m) => m.status !== 'COMPLETED')].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isParticipant = user?.roles?.includes('PARTICIPANT') && !user?.roles?.includes('ADMIN');
  const [allEditions, setAllEditions] = useState<Edition[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [selectedEditionId, setSelectedEditionId] = useState<string | ''>('');
  const [alerts, setAlerts] = useState<MentorAlert[]>([]);
  const [_participation, setParticipation] = useState<UserParticipation[]>([]);
  const [teamProgress, setTeamProgress] = useState<TeamProgress[]>([]);
  const [myTeams, setMyTeams] = useState<TeamMine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const initialLoadDone = useRef(false);

  const navigate = useNavigate();
  const isJudge = user?.roles?.includes('JUDGE');
  const [judgeEvaluations, setJudgeEvaluations] = useState<EvaluationResponse[]>([]);
  const [judgeProjects, setJudgeProjects] = useState<Project[]>([]);

  useEffect(() => {
    if (!isJudge) return;
    Promise.all([getEvaluations(), getProjects()])
      .then(([evals, projs]) => {
        setJudgeEvaluations(evals);
        setJudgeProjects(projs);
      })
      .catch(() => {});
  }, [isJudge]);

  useEffect(() => {
    setLoading(true);
    if (isParticipant) {
      getCurrentEdition()
        .then((edition) => {
          setSelectedEditionId(edition.id);
          return Promise.all([
            getEdition(edition.id),
            getMyTeams()
          ]);
        })
        .then(([editionDetail, teams]) => {
          setDetail(editionDetail);
          setMyTeams(teams);
        })
        .catch((e) => setError(getApiError(e)))
        .finally(() => {
          setLoading(false);
          initialLoadDone.current = true;
        });
    } else {
      getDashboardData()
        .then((dash) => {
          setAllEditions(dash.editions);
          setOrgs(dash.organizations);
          setDetail(dash.currentEditionDetail);
          const editionId = dash.currentEdition?.id;
          if (editionId) {
            setSelectedEditionId(editionId);
            return Promise.all([
              getMentorAlerts(),
              getUserParticipation(editionId),
              getTeamProgress(editionId),
            ]);
          }
          return [[], [], []] as [MentorAlert[], UserParticipation[], TeamProgress[]];
        })
        .then(([mentorAlerts, userPart, teams]) => {
          setAlerts(mentorAlerts as MentorAlert[]);
          setParticipation(userPart as UserParticipation[]);
          setTeamProgress(teams as TeamProgress[]);
        })
        .catch((e) => setError(getApiError(e)))
        .finally(() => {
          setLoading(false);
          initialLoadDone.current = true;
        });
    }
  }, [isParticipant]);

  useEffect(() => {
    // Solo ejecutar si ya pasó la carga inicial y si NO es participante (los admin pueden cambiar de edición)
    if (!initialLoadDone.current || !selectedEditionId || isParticipant) return;
    setError('');
    Promise.all([
      getEdition(selectedEditionId),
      getUserParticipation(selectedEditionId),
      getTeamProgress(selectedEditionId),
    ])
      .then(([editionDetail, userPart, teams]) => {
        setDetail(editionDetail);
        setParticipation(userPart);
        setTeamProgress(teams);
      })
      .catch((e) => setError(getApiError(e)));
  }, [selectedEditionId, isParticipant]);



  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  if (isJudge) {
    return (
      <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
        <Box
          sx={{
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            mb: 3,
            width: '100%',
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>
              Panel del Jurado
            </Typography>
            <Typography variant="body1" sx={{ color: '#78909c' }}>
              Bienvenido. Desde acá podés ver los proyectos a evaluar y tus
              evaluaciones registradas.
            </Typography>
          </Box>
          <Button
            variant="contained"
            sx={{ bgcolor: '#6366F1', borderRadius: 2, ml: 'auto' }}
            onClick={() => navigate('/evaluaciones')}
          >
            Ir a Evaluaciones
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
          <MetricCard
            label="Proyectos disponibles"
            value={judgeProjects.length}
            footer="Para evaluar"
          />
          <MetricCard
            label="Evaluaciones realizadas"
            value={judgeEvaluations.length}
            footer="Por vos"
          />
        </Box>

        <Paper
          variant="outlined"
          sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}
        >
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}
          >
            Proyectos disponibles
          </Typography>
          {judgeProjects.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No hay proyectos disponibles en este momento.
            </Typography>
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
                    const alreadyEvaluated = judgeEvaluations.some(
                      (e) => e.projectId === p.id,
                    );
                    const STATUS_LABELS: Record<string, string> = {
                      AVAILABLE: 'Disponible',
                      ASSIGNED: 'Asignado',
                      IN_DEVELOPMENT: 'En desarrollo',
                      PRESENTED: 'Presentado',
                      FINISHED: 'Finalizado',
                    };
                    return (
                      <TableRow key={p.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{p.title}</TableCell>
                        <TableCell>
                          <Chip
                            label={STATUS_LABELS[p.status] ?? p.status}
                            size="small"
                            color={p.status === 'FINISHED' ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell>
                          {p.editionName ?? '—'}
                        </TableCell>
                        <TableCell align="center">
                          {alreadyEvaluated ? (
                            <Chip label="Evaluado" size="small" color="success" />
                          ) : (
                            <Button
                              size="small"
                              variant="outlined"
                              sx={{ borderColor: '#6366F1', color: '#6366F1' }}
                              onClick={() => navigate('/evaluaciones')}
                            >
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
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Dashboard</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Resumen general del Acelerador</Typography>
        </Box>
        {isParticipant ? (
          <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 600 }}>
            {detail?.name ?? 'Edición actual'}
          </Typography>
        ) : (
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Edición</InputLabel>
            <Select value={selectedEditionId} label="Edición" onChange={(e) => setSelectedEditionId(e.target.value)}>
              {allEditions.map((ed) => <MenuItem key={ed.id} value={ed.id}>{ed.name}</MenuItem>)}
            </Select>
          </FormControl>
        )}
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {!isParticipant && (
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
          <MetricCard label="ONGs activas" value={orgs.filter((o) => o.active).length} footer="Registradas" />
          <MetricCard label="Ediciones" value={allEditions.length} footer={detail?.name ?? '—'} />
          <MetricCard label="Participantes" value={detail?.participants.length ?? 0} footer="En edición" />
          <MetricCard label="Mentores" value={detail?.mentors.length ?? 0} footer="Asignados" />
          <MetricCard label="Proyectos" value={detail?.projects.length ?? 0} footer="En edición" />
          <MetricCard label="Equipos" value={detail?.teams.length ?? 0} footer="Creados" />
        </Box>
      )}

      {detail ? (() => {
        const myParticipantInfo = detail.participants.find((p) => p.user.id === user?.id);
        const myStatus = myParticipantInfo?.status as ParticipantStatus;
        const statusColor = myStatus ? PARTICIPANT_STATUS_COLORS[myStatus] || { bg: '#eee', color: '#333' } : { bg: '#eee', color: '#333' };

        return (
          <>
            {isParticipant && myParticipantInfo && (
              <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>Estado de Inscripción:</Typography>
                <Chip label={myParticipantInfo.statusLabel} sx={{ bgcolor: statusColor.bg, color: statusColor.color, fontWeight: 600 }} />
              </Paper>
            )}

            <EditionProgress detail={detail} />

          <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
            <Paper variant="outlined" sx={{ flex: '1 1 360px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Próximos hitos</Typography>
              <MilestonesSection milestones={detail.milestones} />
            </Paper>
            <Paper variant="outlined" sx={{ flex: '1 1 280px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Progreso de hitos</Typography>
              <MilestoneBar milestones={detail.milestones} />
            </Paper>
          </Box>

          {isParticipant ? (
            myTeams.length > 0 ? (
              myTeams.map((team) => (
                <Paper key={team.id} variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Equipo: {team.name}</Typography>
                    <Chip label={TEAM_STATUS_LABELS[team.status] || team.status} color="primary" />
                  </Box>

                  {team.project ? (
                    <Box sx={{ mb: 3, p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#374151' }}>Proyecto Asignado</Typography>
                          <Typography variant="body1" sx={{ mt: 1, fontWeight: 600 }}>{team.project.title}</Typography>
                          {team.project.description && (
                            <Typography variant="body2" sx={{ color: '#6b7280', mt: 0.5 }}>{team.project.description}</Typography>
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {team.project.status && (
                            <Chip
                              label={PROJECT_STATUS_LABELS[team.project.status as ProjectStatus] ?? team.project.status}
                              size="small"
                              sx={{
                                bgcolor: team.project.status === 'IN_DEVELOPMENT' ? '#FEF3C7' : team.project.status === 'ASSIGNED' ? '#DBEAFE' : '#F1F5F9',
                                color: team.project.status === 'IN_DEVELOPMENT' ? '#D97706' : team.project.status === 'ASSIGNED' ? '#1D4ED8' : '#475569',
                                fontWeight: 600,
                              }}
                            />
                          )}
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => navigate(`/proyectos/${team.project!.id}`)}
                            sx={{ textTransform: 'none', fontSize: 12 }}
                          >
                            Ver más
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Aún no tienen un proyecto asignado.</Typography>
                  )}

                  <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>Participantes</Typography>
                      {team.participants.length > 0 ? (
                        team.participants.map(p => (
                          <Typography key={p.id} variant="body2">• {p.firstName} {p.lastName}</Typography>
                        ))
                      ) : <Typography variant="body2" color="text.secondary">No hay otros participantes.</Typography>}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mb: 1 }}>Mentores asignados</Typography>
                      {team.mentors.length > 0 ? (
                        team.mentors.map(m => (
                          <Typography key={m.id} variant="body2">• {m.firstName} {m.lastName}</Typography>
                        ))
                      ) : <Typography variant="body2" color="text.secondary">Aún no hay mentores asignados.</Typography>}
                    </Box>
                  </Box>
                </Paper>
              ))
            ) : (
              <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', textAlign: 'center' }}>
                <Typography color="text.secondary">Aún no tienes un equipo asignado en esta edición.</Typography>
              </Paper>
            )
          ) : (
            <>
              {teamProgress.length > 0 && (
                <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1.5 }}>Progreso de equipos</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Equipo</TableCell>
                          <TableCell>Proyecto</TableCell>
                          <TableCell>Estado</TableCell>
                          <TableCell align="center">Participantes</TableCell>
                          <TableCell align="center">Seguimientos</TableCell>
                          <TableCell align="center">Alertas</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {teamProgress.map((t) => (
                          <TableRow key={t.teamId}>
                            <TableCell sx={{ fontWeight: 600 }}>{t.teamName}</TableCell>
                            <TableCell>{t.projectTitle ?? '—'}</TableCell>
                            <TableCell><Chip label={t.teamStatus} size="small" color={STATUS_COLORS[t.teamStatus] ?? 'default'} /></TableCell>
                            <TableCell align="center">{t.totalParticipants}</TableCell>
                            <TableCell align="center">{t.totalFollowups}</TableCell>
                            <TableCell align="center">{t.hasAlerts ? <Chip label="⚠" size="small" color="warning" /> : '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}

              {alerts.length > 0 && (
                <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1.5 }}>Alertas de mentores</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                      <TableCell>Equipo</TableCell>
                      <TableCell>Autor</TableCell>
                      <TableCell>Contenido</TableCell>
                      <TableCell>Categoría</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {alerts.map((a) => (
                            <TableRow key={a.followupId}>
                              <TableCell sx={{ fontWeight: 600 }}>{a.teamName}</TableCell>
                              <TableCell>{a.authorName}</TableCell>
                              <TableCell>{a.content}</TableCell>
                              <TableCell><Chip label={a.category} size="small" color="warning" /></TableCell>
                            </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              )}
            </>
          )}
        </>
        );
      })() : (
        !error && (
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography color="text.secondary">Seleccioná una edición para ver sus datos</Typography>
          </Paper>
        )
      )}
    </Box>
  );
}

// ---- Sub-components ----

function EditionProgress({ detail }: { detail: EditionDetail }) {
  const progress = getProgress(detail);
  const stepIdx = getStepIndex(detail);

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#e0e0e0', bgcolor: '#fff', mb: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Edición — {detail.name}</Typography>
      <Box sx={{ width: '100%', height: 10, borderRadius: 5, bgcolor: '#e0e7ff', overflow: 'hidden', mb: 1 }}>
        <Box sx={{ width: `${progress}%`, height: '100%', borderRadius: 5, bgcolor: '#7c4dff', transition: 'width 0.5s ease' }} />
      </Box>
      <Typography variant="body2" sx={{ color: '#78909c', mb: 3 }}>Etapa: {detail.statusLabel} · Progreso {progress}%</Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', maxWidth: 720, mx: 'auto' }}>
        {STEPS.map((step, i) => {
          const isCompleted = i < stepIdx;
          const isActive = i === stepIdx;
          const color = isCompleted ? '#2e7d32' : isActive ? '#7c4dff' : '#bdbdbd';
          return (
            <Box key={step.key} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>
                {i + 1}
              </Box>
              <Typography variant="caption" sx={{ color: '#212121', fontWeight: isActive ? 600 : 400, textAlign: 'center', lineHeight: 1.2 }}>
                {step.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}

function MilestonesSection({ milestones }: { milestones: MilestoneSummary[] }) {
  const upcoming = upcomingMilestones(milestones);
  if (!upcoming.length) return <Typography variant="body2" color="text.secondary">No hay hitos pendientes</Typography>;
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nombre</TableCell>
            <TableCell>Fecha</TableCell>
            <TableCell>Tipo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {upcoming.map((m) => (
            <TableRow key={m.id}>
              <TableCell sx={{ fontWeight: 500 }}>{m.name}</TableCell>
              <TableCell>{new Date(m.date).toLocaleDateString('es-AR')}</TableCell>
              <TableCell><Chip label={m.typeLabel} size="small" variant="outlined" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function MilestoneBar({ milestones }: { milestones: MilestoneSummary[] }) {
  const completed = milestones.filter((m) => m.status === 'COMPLETED').length;
  const total = milestones.length;
  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 0.5, mb: 1.5, height: 24 }}>
        {milestones.map((m) => (
          <Box key={m.id} title={`${m.name}: ${m.statusLabel}`}
            sx={{ flex: 1, borderRadius: 1, bgcolor: m.status === 'COMPLETED' ? '#2e7d32' : '#e0e0e0', transition: 'background 0.3s' }}
          />
        ))}
      </Box>
      <Typography variant="caption" sx={{ color: '#78909c' }}>{completed}/{total} hitos completados ({total ? Math.round(completed / total * 100) : 0}%)</Typography>
    </Box>
  );
}
