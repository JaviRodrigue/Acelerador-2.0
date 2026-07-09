import React from 'react';
import { AppBar, Toolbar, Typography, Box, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Navbar: React.FC = () => {
  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={1}
      sx={{
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', maxWidth: 1280, width: '100%', margin: '0 auto' }}>
        {/* Logo */}
        <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
          Acelerador 2.0
        </Typography>

        {/* Navigation */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 4 }}>
          <Button color="inherit" component={RouterLink} to="/inicio">Inicio</Button>
          <Button color="inherit">Programa</Button>
          <Button color="inherit">Contacto</Button>
        </Box>

        {/* User Actions */}
        <Button
          variant="contained"
          color="primary"
          component={RouterLink}
          to="/login"
          sx={{
            borderRadius: '9999px',
            textTransform: 'none',
            fontWeight: 'bold',
            px: 3,
            py: 1,
          }}
        >
          Iniciar sesión
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
