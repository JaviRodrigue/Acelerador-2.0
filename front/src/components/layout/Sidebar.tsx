import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Drawer, List, ListItem, ListItemButton, ListItemText, Toolbar } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';

const drawerWidth = 240;

const ROLE_ACCESS: Record<string, string[]> = {
  Dashboard:    ['ADMIN', 'PARTICIPANT', 'MENTOR', 'NGO_MANAGER', 'COMPANY_MANAGER', 'JUDGE'],
  Ediciones:    ['ADMIN', 'COMPANY_MANAGER', 'NGO_MANAGER'],
  ONGs:         ['ADMIN'],
  usuariosAdmin: ['ADMIN'],
  usuariosNGO:  ['NGO_MANAGER'],
  misParticipantesONG: ['NGO_MANAGER'],
  Mentores:     ['COMPANY_MANAGER'],
  Equipos:      ['ADMIN', 'PARTICIPANT', 'MENTOR'],
  Seguimiento:  ['ADMIN', 'PARTICIPANT', 'MENTOR', 'NGO_MANAGER'],
  Evaluaciones: ['JUDGE', 'ADMIN'],
  Configuracion: ['ADMIN'],
  Perfil:       ['ADMIN', 'PARTICIPANT', 'MENTOR', 'NGO_MANAGER', 'COMPANY_MANAGER', 'JUDGE'],
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const userRoles = user?.roles ?? [];

  const navItems = [
    { name: 'Dashboard', key: 'Dashboard', path: '/dashboard' },
    { name: 'Ediciones', key: 'Ediciones', path: '/ediciones' },
    { name: 'Mentores', key: 'Mentores', path: '/mentores' },
    { name: 'Usuarios', key: 'usuariosAdmin', path: '/usuarios' },
    { name: 'Organizaciones', key: 'ONGs', path: '/ongs' },
    { name: 'Validar Participantes', key: 'usuariosNGO', path: '/validar-participantes' },
    { name: 'Mis Participantes', key: 'misParticipantesONG', path: '/mis-participantes' },
    { name: 'Equipos', key: 'Equipos', path: '/equipos' },
    { name: 'Seguimiento', key: 'Seguimiento', path: '/seguimiento' },
    { name: 'Evaluaciones', key: 'Evaluaciones', path: '/evaluaciones' },
    { name: 'Configuración', key: 'Configuracion', path: '/configuracion' },
    { name: 'Perfil', key: 'Perfil', path: '/perfil' },
  ].filter(item => {
    const allowed = ROLE_ACCESS[item.key];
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
          <ListItem key={item.key} disablePadding>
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
