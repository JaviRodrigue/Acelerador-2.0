// src/pages/SeguimientoPage.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';

const SeguimientoPage: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        width: '100%',
      }}
    >
      <Typography variant="h2" component="h1" sx={{ fontWeight: 'bold' }}>
        SEGUIMIENTO
      </Typography>
    </Box>
  );
};

export default SeguimientoPage;
