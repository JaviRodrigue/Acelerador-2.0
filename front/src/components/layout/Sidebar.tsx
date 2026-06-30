// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Drawer, List, ListItem, ListItemButton, ListItemText, Toolbar } from '@mui/material';

const drawerWidth = 240;

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Ediciones', path: '/ediciones' },
    { name: 'ONGs', path: '/ongs' },
    { name: 'Equipos', path: '/equipos' },
    { name: 'Seguimiento', path: '/seguimiento' },
    { name: 'Perfil', path: '/perfil' },
  ];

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
