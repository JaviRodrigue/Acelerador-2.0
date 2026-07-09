import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import TeamCard from '../components/equipos/TeamCard';
import TeamDetailView from '../components/equipos/TeamDetailView';
import { getTeams, getMyTeams } from '../api/teams.service';
import { Team, TeamMine } from '../types/team';

const EquiposPage: React.FC = () => {
  const { user } = useAuth();
  const isParticipant = user?.roles?.includes('PARTICIPANT');
  const [teams, setTeams] = useState<Team[]>([]);
  const [myTeams, setMyTeams] = useState<TeamMine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        if (isParticipant) {
          const data = await getMyTeams();
          setMyTeams(data);
        } else {
          const data = await getTeams();
          setTeams(data);
        }
      } catch (err) {
        setError('Error al cargar los equipos.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isParticipant]);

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
        {isParticipant ? 'Mis Equipos' : 'Equipos'}
      </Typography>

      {isParticipant ? (
        <Box>
          {myTeams.map(team => (
            <TeamDetailView key={team.id} team={team} currentUserId={user?.id ?? ''} />
          ))}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {teams.map(team => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={team.id}>
                <TeamCard team={team} />
              </Grid>
            ))}
        </Grid>
      )}

      {((isParticipant && myTeams.length === 0) || (!isParticipant && teams.length === 0)) && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No hay equipos disponibles
        </Typography>
      )}
    </Box>
  );
};

export default EquiposPage;
