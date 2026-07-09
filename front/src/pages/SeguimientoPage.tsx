import React, { useEffect, useState, useCallback } from 'react';
import { Box, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import { getFollowups } from '../api/followups.service';
import { getTeams } from '../api/teams.service';
import { Followup } from '../types/followup';
import { Team } from '../types/team';
import ObservationCard from '../components/Seguimiento/ObservationCard';
import ObservationForm from '../components/Seguimiento/ObservationForm';
import SummaryCard from '../components/Seguimiento/SummaryCard';
import { useAuth } from '../hooks/useAuth';

const SeguimientoPage: React.FC = () => {
  const { user: authUser } = useAuth(); // Ponytail: Get authenticated user
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ponytail: Check if user has 'participante' role
  const isParticipant = authUser?.roles?.some(
    (roleObj) => roleObj.role?.name === 'participante' // Ponytail: Added optional chaining here
  );


  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [followupsData, teamsData] = await Promise.all([getFollowups(), getTeams()]);
      setFollowups(followupsData);
      setTeams(teamsData);
    } catch (err) {
      setError('Error al cargar los datos de seguimiento. Por favor, intente de nuevo más tarde.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 'bold' }}>
        Seguimiento
      </Typography>
      
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <ObservationCard followups={followups} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              {!isParticipant && ( // Ponytail: Conditionally render form
                <ObservationForm teams={teams} onNewObservation={fetchData} />
              )}
            </Grid>
            <Grid size={{ xs: 12 }}>
              <SummaryCard followups={followups} teams={teams} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SeguimientoPage;
