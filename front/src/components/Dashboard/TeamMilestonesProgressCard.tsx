import { useState } from 'react';
import { Paper, Typography, Box, Pagination } from '@mui/material';
import { MilestoneBar } from './MilestoneBar';
import type { MilestoneSummary } from '../../types/edition';
import type { TeamProgress } from '../../api/dashboard.service';

interface Props {
  milestones: MilestoneSummary[];
  teamProgress: TeamProgress[];
}

export function TeamMilestonesProgressCard({ milestones, teamProgress }: Props) {
  const [page, setPage] = useState(1);
  const teamsPerPage = 5;
  const paginatedTeams = teamProgress.slice((page - 1) * teamsPerPage, page * teamsPerPage);

  if (teamProgress.length === 0) {
    return (
      <Paper variant="outlined" sx={{ flex: '1 1 280px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Progreso de hitos por equipo</Typography>
        <Typography variant="body2" color="text.secondary">No hay equipos creados aún.</Typography>
      </Paper>
    );
  }

  return (
    <Paper variant="outlined" sx={{ flex: '1 1 280px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Progreso de hitos por equipo</Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {paginatedTeams.map((t) => (
          <Box key={t.teamId} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="body2" sx={{ minWidth: 120, fontWeight: 600, color: '#37474f' }}>
              {t.teamName}
            </Typography>
            <Box sx={{ flex: 1 }}>
              <MilestoneBar milestones={milestones} teamMilestones={t.teamMilestones ?? []} />
            </Box>
          </Box>
        ))}
      </Box>

      {teamProgress.length > teamsPerPage && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination 
            count={Math.ceil(teamProgress.length / teamsPerPage)} 
            page={page} 
            onChange={(_, p) => setPage(p)} 
            size="small" 
            color="primary"
          />
        </Box>
      )}
    </Paper>
  );
}
