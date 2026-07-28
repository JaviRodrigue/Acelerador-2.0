import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import { Followup } from '../../types/followup';
import { isThisWeek } from 'date-fns';

interface SummaryCardProps {
  followups: Followup[];
}

const SummaryCard: React.FC<SummaryCardProps> = ({ followups }) => {
  const safeFollowups = followups || [];

  const observationsThisWeek = safeFollowups.filter((f) =>
    isThisWeek(new Date(f.createdAt), { weekStartsOn: 1 }),
  ).length;

  return (
    <Card>
      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
        <Stack direction="row" spacing={4} alignItems="center" justifyContent="center">
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Observaciones esta semana
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {observationsThisWeek}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SummaryCard;
