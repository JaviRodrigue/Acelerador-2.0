import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import StatusChip from '../shared/StatusChip';
import MemberCircles from './MemberCircles';
import { Team, TEAM_STATUS_LABELS } from '../../types/team';

interface TeamCardProps {
  team: Team;
}

const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  return (
    <Card>
      <CardContent sx={{ position: 'relative', p: 3 }}>
        {/* Header Section */}
        <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
          <StatusChip status={TEAM_STATUS_LABELS[team.status] as any} />
        </Box>
        
        <Stack spacing={2}>
          {/* Team Name */}
          <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', pr: '120px' /* Space for the chip */ }}>
            {team.name}
          </Typography>

          {/* Project Info */}
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Proyecto
            </Typography>
            <Typography variant="body1" color="text.primary">
              {team.project?.title || 'No asignado'}
            </Typography>
          </Box>

          {/* Footer Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pt: 2 }}>
            <MemberCircles count={team.participantCount || 0} />
            <Typography variant="body2" color="text.secondary">
              {team.participantCount || 0} miembros
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default TeamCard;
