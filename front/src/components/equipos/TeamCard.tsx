import React from 'react';
import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import StatusChip from '../shared/StatusChip';
import MemberCircles from './MemberCircles';

// Define the shape of the team data we expect
interface Member {
  id: number;
}

type Status = 'Activo' | 'Pausado' | 'Rechazada' | 'Planificación' | 'Finalizada' | 'Ejecución';

export interface Team {
  id: number;
  name: string;
  projectName: string;
  status: Status;
  members: Member[];
}

interface TeamCardProps {
  team: Team;
}

const TeamCard: React.FC<TeamCardProps> = ({ team }) => {
  return (
    <Card>
      <CardContent sx={{ position: 'relative', p: 3 }}>
        {/* Header Section */}
        <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
          <StatusChip status={team.status} />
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
              {team.projectName}
            </Typography>
          </Box>

          {/* Footer Section */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ pt: 2 }}>
            <MemberCircles members={team.members} />
            <Typography variant="body2" color="text.secondary">
              {team.members.length} miembros
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default TeamCard;
