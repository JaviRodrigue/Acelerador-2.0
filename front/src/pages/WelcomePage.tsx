// src/pages/WelcomePage.tsx
import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography, Button, Stack } from '@mui/material';

const WelcomePage: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        textAlign: 'center',
      }}
    >
      <Typography variant="h2" component="h1" sx={{ fontWeight: 'bold' }} gutterBottom>
        PANTALLA PRINCIPAL
      </Typography>
      <Stack direction="row" spacing={4} sx={{ mt: 4 }}>
        <Button
          component={RouterLink}
          to="/login"
          variant="contained"
          size="large"
          sx={{ padding: '15px 45px', fontSize: '1.2rem' }}
        >
          Iniciar Sesión
        </Button>
        <Button
          component={RouterLink}
          to="/register"
          variant="outlined"
          size="large"
          sx={{ padding: '15px 45px', fontSize: '1.2rem' }}
        >
          Registrarse
        </Button>
      </Stack>
    </Box>
  );
};

export default WelcomePage;
