import React from 'react';
import { Box, Grid } from '@mui/material';
import SectionTitle from './SectionTitle';
import RoleCard from './RoleCard';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import PersonIcon from '@mui/icons-material/Person';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';

const roles = [
  {
    icon: <AdminPanelSettingsIcon />,
    title: 'Administrador',
    description: 'Gestiona usuarios, ediciones, proyectos y equipos.',
  },
  {
    icon: <SupervisorAccountIcon />,
    title: 'Mentor',
    description: 'Acompaña equipos, registra avances y observaciones.',
  },
  {
    icon: <PersonIcon />,
    title: 'Participante',
    description: 'Consulta su equipo, proyecto, hitos y entregables.',
  },
  {
    icon: <CorporateFareIcon />,
    title: 'Referente ONG',
    description: 'Visualiza el estado de los participantes de su organización.',
  },
];

const RolesSection: React.FC = () => {
  return (
    <Box component="section" sx={{ py: 8 }}>
      <SectionTitle title="Roles dentro del sistema" />
      <Grid container spacing={4}>
        {roles.map((role, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <RoleCard
              icon={role.icon}
              title={role.title}
              description={role.description}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default RolesSection;
