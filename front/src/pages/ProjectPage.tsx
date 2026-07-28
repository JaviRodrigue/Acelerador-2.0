import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, CircularProgress, Paper, Chip, Stack, Avatar, Button,
} from '@mui/material';
import { ArrowBack, People, School, CalendarMonth } from '@mui/icons-material';
import { getProject } from '../api/projects.service';
import { getMyTeams } from '../api/teams.service';
import { getFollowups } from '../api/followups.service';
import { getMilestones } from '../api/milestones.service';
import { getCurrentEdition } from '../api/editions.service';
import type { Project, ProjectStatus } from '../types/project';
import type { TeamMine } from '../types/team';
import type { Followup } from '../types/followup';
import type { MilestoneSummary } from '../types/edition';
import { useAuth } from '../hooks/useAuth';
import { PROJECT_STATUS_LABELS } from '../types/project';
import { FOLLOWUP_CATEGORY_LABELS, FOLLOWUP_CATEGORY_COLORS } from '../types/followup';

const STATUS_COLORS: Record<ProjectStatus, { bg: string; color: string }> = {
  AVAILABLE:         { bg: '#F1F5F9', color: '#475569' },
  ASSIGNED:          { bg: '#DBEAFE', color: '#1D4ED8' },
  IN_DEVELOPMENT:    { bg: '#FEF3C7', color: '#D97706' },
  PRESENTED:         { bg: '#DBEAFE', color: '#1D4ED8' },
  FINISHED:          { bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:          { bg: '#FEE2E2', color: '#DC2626' },
};

const STATUS_STEPS: { key: ProjectStatus; label: string }[] = [
  { key: 'ASSIGNED', label: 'Asignado' },
  { key: 'IN_DEVELOPMENT', label: 'En desarrollo' },
  { key: 'PRESENTED', label: 'Presentado' },
  { key: 'FINISHED', label: 'Finalizado' },
];

const TEAM_STATUS_LABELS: Record<string, string> = {
  FORMING: 'Formándose',
  ACTIVE: 'Activo',
  FINISHED: 'Finalizado',
};

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [team, setTeam] = useState<TeamMine | null>(null);
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [milestones, setMilestones] = useState<MilestoneSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');

    const load = async () => {
      try {
        const [proj, myTeamsResult] = await Promise.all([
          getProject(id),
          getMyTeams(),
        ]);
        setProject(proj);

        const matchedTeam = (myTeamsResult.data as TeamMine[]).find((t) => t.project?.id === id);
        setTeam(matchedTeam ?? null);

        const [followupsData, editionCurrent] = await Promise.all([
          matchedTeam ? getFollowups(matchedTeam.id) : Promise.resolve([] as Followup[]),
          getCurrentEdition().catch(() => null),
        ]);
        setFollowups(followupsData);

        if (editionCurrent) {
          const ms = await getMilestones(editionCurrent.id);
          setMilestones(ms);
        }
      } catch {
        setError('Error al cargar los datos del proyecto.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  if (error || !project) {
    return (
      <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
        <Typography color="error" sx={{ mb: 2 }}>{error || 'Proyecto no encontrado'}</Typography>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)}>Volver</Button>
      </Box>
    );
  }

  const statusCfg = STATUS_COLORS[project.status] ?? STATUS_COLORS.AVAILABLE;
  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === project.status);
  const avances = followups.filter((f) => f.category === 'AVANCE');
  const pendingMilestones = milestones
    .filter((m) => m.status !== 'COMPLETED')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const completedMilestones = milestones.filter((m) => m.status === 'COMPLETED');

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 2, textTransform: 'none' }}>
        Volver
      </Button>

      <Typography variant="h4" sx={{ fontWeight: 800, color: '#0F172A', mb: 1 }}>
        {project.title}
      </Typography>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 3 }}>
        <Chip
          label={PROJECT_STATUS_LABELS[project.status] ?? project.status}
          sx={{ bgcolor: statusCfg.bg, color: statusCfg.color, fontWeight: 600 }}
        />
        <Typography variant="body2" sx={{ color: '#64748B' }}>
          {project.editionName}
        </Typography>
      </Stack>

      {/* Status progress bar */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#E2E8F0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>Estado del proyecto</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', maxWidth: 700, mx: 'auto' }}>
          {STATUS_STEPS.map((step, i) => {
            const isCompleted = i <= currentStepIdx;
            const isActive = i === currentStepIdx;
            const color = isCompleted ? '#2e7d32' : '#bdbdbd';
            return (
              <Box key={step.key} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, mb: 0.5 }}>
                  {i + 1}
                </Box>
                <Typography variant="caption" sx={{ color, fontWeight: isActive ? 700 : 400, textAlign: 'center' }}>
                  {step.label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Paper>

      {/* Description */}
      {project.description && (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#E2E8F0', mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 1 }}>Descripción</Typography>
          <Typography variant="body1" sx={{ color: '#334155', whiteSpace: 'pre-wrap' }}>{project.description}</Typography>
        </Paper>
      )}

      {/* Team info */}
      {team && (
        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#E2E8F0', mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A' }}>Equipo</Typography>
            <Chip label={TEAM_STATUS_LABELS[team.status] ?? team.status} size="small" color="primary" />
          </Box>
          <Stack direction="row" spacing={4} flexWrap="wrap" useFlexGap>
            <Box sx={{ minWidth: 200 }}>
              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                <People sx={{ fontSize: 18, color: '#6366F1' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>Participantes</Typography>
              </Stack>
              {team.participants.length > 0 ? team.participants.map((p) => (
                <Stack key={p.id} direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: '#6366F1' }}>
                    {p.firstName?.[0]}{p.lastName?.[0]}
                  </Avatar>
                  <Typography variant="body2">{p.firstName} {p.lastName}</Typography>
                </Stack>
              )) : <Typography variant="body2" color="text.secondary">Sin participantes</Typography>}
            </Box>
            <Box sx={{ minWidth: 200 }}>
              <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                <School sx={{ fontSize: 18, color: '#6366F1' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>Mentores</Typography>
              </Stack>
              {team.mentors.length > 0 ? team.mentors.map((m) => (
                <Stack key={m.id} direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <Avatar sx={{ width: 24, height: 24, fontSize: 12, bgcolor: '#7c3aed' }}>
                    {m.firstName?.[0]}{m.lastName?.[0]}
                  </Avatar>
                  <Typography variant="body2">{m.firstName} {m.lastName}</Typography>
                </Stack>
              )) : <Typography variant="body2" color="text.secondary">Sin mentores asignados</Typography>}
            </Box>
          </Stack>
        </Paper>
      )}

      {/* Avances (Followups AVANCE) */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#E2E8F0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A', mb: 2 }}>Avances del proyecto</Typography>
        {avances.length === 0 ? (
          <Typography variant="body2" color="text.secondary">Aún no hay avances registrados.</Typography>
        ) : (
          <Stack spacing={2} sx={{ maxHeight: 400, overflow: 'auto' }}>
            {avances.map((f) => (
              <Box key={f.id} sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, borderLeft: `4px solid ${FOLLOWUP_CATEGORY_COLORS[f.category] ?? '#757575'}` }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                  <Chip label={FOLLOWUP_CATEGORY_LABELS[f.category] ?? f.category} size="small"
                    sx={{ bgcolor: FOLLOWUP_CATEGORY_COLORS[f.category] ?? '#757575', color: '#fff', fontWeight: 600, fontSize: 11 }} />
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                    {new Date(f.createdAt).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: '#334155', mt: 0.5 }}>{f.content}</Typography>
                {f.authorName && (
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.5 }}>
                    — {f.authorName}
                  </Typography>
                )}
              </Box>
            ))}
          </Stack>
        )}
      </Paper>

      {/* Milestones */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, borderColor: '#E2E8F0', mb: 3 }}>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 2 }}>
          <CalendarMonth sx={{ fontSize: 20, color: '#6366F1' }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#0F172A' }}>Hitos y entregas</Typography>
        </Stack>
        {milestones.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay hitos registrados para esta edición.</Typography>
        ) : (
          <Stack spacing={1.5}>
            {pendingMilestones.map((m) => (
              <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, bgcolor: '#FEF3C7', borderRadius: 1 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#D97706', flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{m.name}</Typography>
                  {m.description && <Typography variant="caption" color="text.secondary">{m.description}</Typography>}
                </Box>
                <Typography variant="caption" sx={{ color: '#92400E', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {new Date(m.date).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                </Typography>
                <Chip label={m.typeLabel} size="small" variant="outlined" sx={{ fontSize: 10 }} />
              </Box>
            ))}
            {completedMilestones.map((m) => (
              <Box key={m.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1.5, bgcolor: '#F1F5F9', borderRadius: 1, opacity: 0.7 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#16A34A', flexShrink: 0 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, textDecoration: 'line-through' }}>{m.name}</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#64748B', whiteSpace: 'nowrap' }}>
                  {new Date(m.date).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' })}
                </Typography>
                <Chip label="Completado" size="small" sx={{ bgcolor: '#DCFCE7', color: '#16A34A', fontSize: 10 }} />
              </Box>
            ))}
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
