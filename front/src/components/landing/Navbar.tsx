import React from 'react';
import { AppBar, Toolbar, Typography, Box } from '@mui/material';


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

        <Box sx={{ flexGrow: 1 }} />
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
