import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, Paper } from '@mui/material';
import { getStatistics, Statistics } from '../../api/statistics.service';

const StatisticsSection: React.FC = () => {
  const [statistics, setStatistics] = useState<Statistics | null>(null);

  useEffect(() => {
    getStatistics().then(setStatistics);
  }, []);

  return (
    <Box sx={{ py: 8 }}>
      <Typography variant="h4" component="h2" sx={{ mb: 4, textAlign: 'center', fontWeight: 'bold' }}>
        Nuestra Comunidad en Números
      </Typography>
      {statistics ? (
        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={3} sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h3" component="p" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                {statistics.editions}
              </Typography>
              <Typography variant="subtitle1">Ediciones</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={3} sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h3" component="p" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                {statistics.organizations}
              </Typography>
              <Typography variant="subtitle1">Organizaciones</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={3} sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h3" component="p" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                {statistics.teams}
              </Typography>
              <Typography variant="subtitle1">Equipos</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={3} sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <Typography variant="h3" component="p" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                {statistics.participants}
              </Typography>
              <Typography variant="subtitle1">Participantes</Typography>
            </Paper>
          </Grid>
        </Grid>
      ) : (
        <Typography sx={{ textAlign: 'center' }}>Cargando...</Typography>
      )}
    </Box>
  );
};

export default StatisticsSection;
