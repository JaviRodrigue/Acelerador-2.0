import React, { useState } from 'react';
import { Box, Container, Typography, Link, Button } from '@mui/material';
import ContactInfoDialog from './ContactInfoDialog';

const Footer: React.FC = () => {
  const [contactOpen, setContactOpen] = useState(false);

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
            <Button
              onClick={() => setContactOpen(true)}
              sx={{
                color: 'inherit',
                p: 0,
                minWidth: 0,
                verticalAlign: 'baseline',
                fontSize: '1rem',
                textTransform: 'none',
                '&:hover': { backgroundColor: 'transparent', textDecoration: 'underline' },
              }}
            >
              Contacto
            </Button>
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ pt: 2 }}>
          {'© '}
          {new Date().getFullYear()}
          {' Acelerador 2.0. Todos los derechos reservados.'}
        </Typography>
      </Container>
      <ContactInfoDialog open={contactOpen} onClose={() => setContactOpen(false)} />
    </Box>
  );
};

export default Footer;
