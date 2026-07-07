import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import { Followup } from '../../types/followup';
import { Team } from '../../types/team';
import { isThisWeek } from 'date-fns';

interface SummaryCardProps {
  followups: Followup[];
  teams: Team[];
}

const SummaryCard: React.FC<SummaryCardProps> = ({ followups, teams }) => {
  const allObservations = [];
  const safeFollowups = followups || [];

  for (let i = 0; i < safeFollowups.length; i++) {
    const f = safeFollowups[i];
    if (f && f.observations) {
      for (let j = 0; j < f.observations.length; j++) {
        allObservations.push(f.observations[j]);
      }
    }
  }

  const observationsThisWeek = allObservations
    .filter(o => isThisWeek(new Date(o.createdAt), { weekStartsOn: 1 })).length;

  const teamsWithAlerts = teams.filter(t => t.status === 'WITH_ALERTS').length;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Resumen
        </Typography>
        <Stack spacing={3}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Observaciones esta semana
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {observationsThisWeek}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Equipos con alertas
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: teamsWithAlerts > 0 ? 'warning.main' : 'text.primary' }}>
              {teamsWithAlerts}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;
