import { Box, Typography } from '@mui/material';
import type { MilestoneSummary } from '../../types/edition';
import type { TeamMilestone } from '../../types/team_milestone';

export function MilestoneBar({ milestones, teamMilestones }: { milestones: MilestoneSummary[], teamMilestones?: TeamMilestone[] }) {
  // Si nos pasan teamMilestones, estamos en la vista de un equipo específico
  const isTeamView = teamMilestones !== undefined;
  
  // If the milestone has completedTeams provided (Admin dashboard), we use that logic
  // Otherwise we keep a fallback for when the milestone itself is just "COMPLETED"
  const hasTeamStats = !isTeamView && milestones.length > 0 && milestones[0].totalTeams !== undefined;

  let totalCompleted = 0;
  let totalItems = milestones.length;

  if (isTeamView) {
    totalCompleted = teamMilestones.filter((tm) => tm.status !== 'PENDING').length;
  } else if (hasTeamStats) {
    totalCompleted = milestones.reduce((sum, m) => sum + (m.completedTeams || 0), 0);
    totalItems = milestones.reduce((sum, m) => sum + (m.totalTeams || 0), 0);
  } else {
    totalCompleted = milestones.filter((m) => m.status === 'COMPLETED').length;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 0.5, mb: 1.5, height: 24 }}>
        {milestones.map((m) => {
          let progress = 0;
          let tooltip = m.name;

          if (isTeamView) {
            const tm = teamMilestones.find(t => t.milestoneId === m.id);
            if (tm && tm.status !== 'PENDING') {
              progress = 100;
              tooltip = `${m.name}: Entregado`;
            } else {
              progress = 0;
              tooltip = `${m.name}: Pendiente`;
            }
          } else if (m.totalTeams && m.totalTeams > 0) {
            progress = ((m.completedTeams || 0) / m.totalTeams) * 100;
            tooltip = `${m.name}: ${m.completedTeams}/${m.totalTeams} equipos`;
          } else {
            progress = m.status === 'COMPLETED' ? 100 : 0;
            tooltip = `${m.name}: ${m.statusLabel}`;
          }

          return (
            <Box
              key={m.id}
              title={tooltip}
              sx={{ flex: 1, borderRadius: 1, bgcolor: '#e0e0e0', overflow: 'hidden', position: 'relative' }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: `${progress}%`,
                  bgcolor: '#2e7d32',
                  transition: 'width 0.3s'
                }}
              />
            </Box>
          );
        })}
      </Box>
      <Typography variant="caption" sx={{ color: '#78909c' }}>
        {isTeamView 
          ? `${totalCompleted}/${totalItems} entregas del equipo (${totalItems ? Math.round(totalCompleted / totalItems * 100) : 0}%)`
          : hasTeamStats 
            ? `${totalCompleted}/${totalItems} entregas totales de equipos (${totalItems ? Math.round(totalCompleted / totalItems * 100) : 0}%)`
            : `${totalCompleted}/${totalItems} hitos completados (${totalItems ? Math.round(totalCompleted / totalItems * 100) : 0}%)`
        }
      </Typography>
    </Box>
  );
}
