import React from 'react';
import { Typography, Box } from '@mui/material';

interface SectionTitleProps {
  title: string;
  description?: string;
}

const SectionTitle: React.FC<SectionTitleProps> = ({ title, description }) => {
  return (
    <Box sx={{ textAlign: 'center', mb: 6 }}>
      <Typography variant="h3" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: '50ch', mx: 'auto' }}>
          {description}
        </Typography>
      )}
    </Box>
  );
};

export default SectionTitle;
