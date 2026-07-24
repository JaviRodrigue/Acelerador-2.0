import { Box, Typography } from '@mui/material';
import type { MilestoneSummary } from '../../types/edition';

export function MilestoneBar({ milestones }: { milestones: MilestoneSummary[] }) {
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
