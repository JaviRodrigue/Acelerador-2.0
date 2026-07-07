import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

interface RoleCardProps {
  icon: React.ReactElement;
  title: string;
  description: string;
}

const RoleCard: React.FC<RoleCardProps> = ({ icon, title, description }) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box component="span" sx={{ fontSize: 28, mr: 1.5, color: 'primary.main', display: 'flex', alignItems: 'center' }}>
            {icon}
          </Box>
          <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold' }}>
            {title}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default RoleCard;
