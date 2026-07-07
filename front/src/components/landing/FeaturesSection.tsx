import React from 'react';
import { Box, Grid } from '@mui/material';
import SectionTitle from './SectionTitle';
import FeatureCard from './FeatureCard';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import GroupWorkIcon from '@mui/icons-material/GroupWork';
import AccountTreeIcon from '@mui/icons-material/AccountTree';

const features = [
  {
    icon: <PeopleIcon />,
    title: 'Usuarios',
    description: 'Administra participantes, mentores, referentes y administradores.',
  },
  {
    icon: <EventIcon />,
    title: 'Ediciones',
    description: 'Gestiona convocatorias, fechas, hitos y entregables.',
  },
  {
    icon: <GroupWorkIcon />,
    title: 'Equipos',
    description: 'Organiza equipos, asigna mentores y participantes.',
  },
  {
    icon: <AccountTreeIcon />,
    title: 'Proyectos',
    description: 'Asocia proyectos a cada edición y realiza seguimiento.',
  },
];

const FeaturesSection: React.FC = () => {
  return (
    <Box component="section" sx={{ py: 8 }}>
      <SectionTitle
        title="¿Qué puedes gestionar?"
        description="Todas las áreas del Programa Acelerador organizadas en una única plataforma."
      />
      <Grid container spacing={4}>
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <FeatureCard
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FeaturesSection;
