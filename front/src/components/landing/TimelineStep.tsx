import React from 'react';
import { Box, Typography } from '@mui/material';

interface TimelineStepProps {
  title: string;
  description: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const TimelineStep: React.FC<TimelineStepProps> = ({ title, description, isFirst = false, isLast = false }) => {
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      position: 'relative',
      width: { xs: '100%', sm: 180 }
    }}>
      {/* Circle and Line */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        mb: 2,
      }}>
        <Box sx={{ flexGrow: 1, height: 2, backgroundColor: isFirst ? 'transparent' : 'primary.main' }} />
        <Box sx={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          backgroundColor: 'primary.main',
          border: '4px solid',
          borderColor: 'background.paper',
          zIndex: 1,
        }} />
        <Box sx={{ flexGrow: 1, height: 2, backgroundColor: isLast ? 'transparent' : 'primary.main' }} />
      </Box>

      {/* Content */}
      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, fontSize: '1rem' }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    </Box>
  );
};

export default TimelineStep;
