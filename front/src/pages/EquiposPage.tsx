import React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import TeamCard, { Team } from '../components/equipos/TeamCard';

// 🐴 ponytail: Mock data. In a real app, this would come from an API call.
const mockTeams: Team[] = [
  { id: 1, name: 'Equipo Alfa', projectName: 'Educación Rural', status: 'Activo', members: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }] },
  { id: 2, name: 'Beta Builders', projectName: 'Salud Comunitaria', status: 'Ejecución', members: [{ id: 1 }, { id: 2 }, { id: 3 }] },
  { id: 3, name: 'Gamma Group', projectName: 'App de Reciclaje', status: 'Planificación', members: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }] },
  { id: 4, name: 'Delta Devs', projectName: 'Plataforma de Voluntariado', status: 'Pausado', members: [{ id: 1 }, { id: 2 }] },
  { id: 5, name: 'Epsilon Engineers', projectName: 'Saneamiento de Aguas', status: 'Finalizada', members: [{ id: 1 }, { id: 2 }, { id: 3 }] },
  { id: 6, name: 'Zeta Force', projectName: 'Iniciativa de Arte Urbano', status: 'Rechazada', members: [{ id: 1 }] },
];


const EquiposPage: React.FC = () => {
  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 'bold' }}>
        Equipos
      </Typography>
      
      <Grid container spacing={3}>
        {mockTeams.map((team) => (
          <Grid item xs={12} sm={6} md={4} key={team.id}>
            <TeamCard team={team} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default EquiposPage;
