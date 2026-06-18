// src/pages/PerfilPage.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';

const PerfilPage: React.FC = () => {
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
        PERFIL
      </Typography>
    </Box>
  );
};

export default PerfilPage;
