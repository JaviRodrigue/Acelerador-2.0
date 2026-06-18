// src/pages/EquiposPage.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';

const EquiposPage: React.FC = () => {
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
        EQUIPOS
      </Typography>
    </Box>
  );
};

export default EquiposPage;
