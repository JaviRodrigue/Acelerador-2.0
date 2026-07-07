import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import { Followup } from '../../types/followup';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ObservationItemProps {
  observation: Followup['observations'][0];
  teamName: string;
}

const ObservationItem: React.FC<ObservationItemProps> = ({ observation, teamName }) => {
  return (
    <Box sx={{ p: 2, backgroundColor: 'grey.100', borderRadius: 2 }}>
      <Stack spacing={1}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontWeight: 'bold' }}>
            {teamName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDistanceToNow(new Date(observation.createdAt), { addSuffix: true, locale: es })}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.primary">
          {observation.message}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {`Por: ${observation.author.firstName} ${observation.author.lastName}`}
        </Typography>
      </Stack>
    </Box>
  );
};


interface ObservationCardProps {
  followups: Followup[];
}

const ObservationCard: React.FC<ObservationCardProps> = ({ followups }) => {
  // Get all observations and sort them by date
  const allObservations = [];
  const safeFollowups = followups || [];

  for (let i = 0; i < safeFollowups.length; i++) {
      const f = safeFollowups[i];
      // Ensure followup and its observations exist before trying to map
      if (f && f.observations) {
          for (let j = 0; j < f.observations.length; j++) {
              const o = f.observations[j];
              allObservations.push({ ...o, teamName: f.team.name });
          }
      }
  }
  allObservations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());


  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Observaciones recientes
        </Typography>
        <Stack spacing={2}>
          {allObservations.map(obs => (
            <ObservationItem key={obs.id} observation={obs} teamName={obs.teamName} />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ObservationCard;
