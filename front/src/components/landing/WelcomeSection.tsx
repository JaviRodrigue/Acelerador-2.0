import React from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const WelcomeSection: React.FC = () => {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
        <Box
          component="img"
          src="/polo-it-logo.jpg"
          alt="Polo IT Logo"
          sx={{ height: 100, width: 100, objectFit: 'contain', mb: 2, borderRadius: '50%' }}
        />
        <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Acelerador 2.0
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ mb: 2 }}>
          Plataforma de gestión del Programa Acelerador.
        </Typography>
        <Typography variant="body1" sx={{ maxWidth: '60ch', mx: 'auto', mb: 4 }}>
          Centraliza la administración de participantes, equipos, mentores, organizaciones, proyectos y ediciones desde una única plataforma.
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          component={RouterLink}
          to="/login"
          sx={{
            borderRadius: '9999px',
            textTransform: 'none',
            fontWeight: 'bold',
            px: 5,
            py: 1.5,
          }}
        >
          Iniciar sesión
        </Button>
      </CardContent>
    </Card>
  );
};

export default WelcomeSection;
