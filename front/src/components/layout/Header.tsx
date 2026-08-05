// src/components/layout/Header.tsx
import React from 'react';
import { AppBar, Toolbar, Typography, Box, IconButton, Tooltip } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../hooks/useAuth';

const Header: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();

  const userRole = user?.roles?.[0] || 'USER'; // ponytail: default to USER if no roles
  const userName = user?.firstName || '';

  return (
    <AppBar 
      position="fixed" 
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: '#fff', color: '#000' }}
    >
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexGrow: 1 }}>
          <Box
            component="img"
            src="/polo-it-logo.jpg"
            alt="Polo IT Logo"
            sx={{ height: 32, width: 32, objectFit: 'contain', borderRadius: '50%' }}
          />
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold' }}>
            Acelerador POLO
          </Typography>
        </Box>
        {isAuthenticated && user && (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body1" sx={{ mr: 2 }}>
              {userRole.toUpperCase()} {userName}
            </Typography>
            <Tooltip title="Cerrar sesión">
              <IconButton onClick={logout} color="inherit">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
