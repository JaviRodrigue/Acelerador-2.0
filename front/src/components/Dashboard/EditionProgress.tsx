import { Box, Paper, Typography } from '@mui/material';
import type { EditionDetail } from '../../types/edition';

const STEPS = [
  { label: 'Planificación', key: 'PLANNED' },
  { label: 'Convocatoria', key: 'OPEN' },
  { label: 'Armado equipos', key: 'TEAMS' },
  { label: 'Ejecución', key: 'ACTIVE' },
  { label: 'Evaluación', key: 'CLOSING' },
  { label: 'Cierre', key: 'FINISHED' },
];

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

export function EditionProgress({ detail }: { detail: EditionDetail }) {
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
