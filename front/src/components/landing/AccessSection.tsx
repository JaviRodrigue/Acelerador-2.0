import React from 'react';
import { Card, CardContent, Typography, Button, Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const AccessSection: React.FC = () => {
  return (
    <Card sx={{ backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
      <CardContent sx={{ p: { xs: 4, md: 6 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ textAlign: { xs: 'center', md: 'left' }, mb: { xs: 3, md: 0 } }}>
          <Typography variant="h4" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
            ¿Ya formas parte del Programa Acelerador?
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.8 }}>
            Accede a la plataforma para continuar con el seguimiento y la gestión del programa.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          component={RouterLink}
          to="/login"
          sx={{
            borderRadius: '9999px',
            textTransform: 'none',
            fontWeight: 'bold',
            px: 5,
            py: 1.5,
            color: 'primary.main',
            backgroundColor: 'white',
            '&:hover': {
              backgroundColor: '#F0F0F0'
            }
          }}
        >
          Iniciar sesión
        </Button>
      </CardContent>
    </Card>
  );
};

export default AccessSection;
