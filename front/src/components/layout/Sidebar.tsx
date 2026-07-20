// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Drawer, List, ListItem, ListItemButton, ListItemText, Toolbar } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

const drawerWidth = 240;

const ROLE_ACCESS: Record<string, string[]> = {
  Dashboard:    ['ADMIN', 'PARTICIPANT', 'MENTOR', 'NGO_MANAGER', 'COMPANY_MANAGER', 'JUDGE'],
  Participantes: ['ADMIN', 'MENTOR'],
  Ediciones:    ['ADMIN'],
  Mentores:     ['ADMIN'],
  ONGs:         ['ADMIN', 'NGO_MANAGER'],
  Usuarios:     ['ADMIN'],
  Equipos:      ['ADMIN', 'PARTICIPANT', 'MENTOR'],
  Seguimiento:  ['ADMIN', 'PARTICIPANT', 'MENTOR'],
  Perfil:       ['ADMIN', 'PARTICIPANT', 'MENTOR', 'NGO_MANAGER', 'COMPANY_MANAGER', 'JUDGE'],
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const userRoles = user?.roles ?? [];

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Participantes', path: '/participantes' },
    { name: 'Ediciones', path: '/ediciones' },
    { name: 'Mentores', path: '/mentores' },
    { name: 'Usuarios', path: '/usuarios' },
    { name: 'ONGs', path: '/ongs' },
    { name: 'Equipos', path: '/equipos' },
    { name: 'Seguimiento', path: '/seguimiento' },
    { name: 'Perfil', path: '/perfil' },
  ].filter(item => {
    const allowed = ROLE_ACCESS[item.name];
    return allowed ? userRoles.some(r => allowed.includes(r)) : true;
  });

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
      }}
    >
      <Toolbar /> 
      <List>
        {navItems.map((item) => (
          <ListItem key={item.name} disablePadding>
            <ListItemButton
              component={NavLink}
              to={item.path}
              selected={location.pathname === item.path}
            >
              <ListItemText primary={item.name} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
