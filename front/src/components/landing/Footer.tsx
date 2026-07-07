import React from 'react';
import { Box, Container, Typography, Link } from '@mui/material';

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 4,
        px: 2,
        mt: 'auto',
        backgroundColor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h6" color="text.primary" gutterBottom sx={{ fontWeight: 'bold' }}>
            Acelerador 2.0
          </Typography>
          <Box>
            <Link href="/inicio" color="inherit" sx={{ mr: 2 }}>
              Inicio
            </Link>
            <Link href="#" color="inherit" sx={{ mr: 2 }}>
              Programa
            </Link>
            <Link href="#" color="inherit">
              Contacto
            </Link>
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ pt: 2 }}>
          {'© '}
          {new Date().getFullYear()}
          {' Acelerador 2.0. Todos los derechos reservados.'}
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
