import React, { useEffect, useState, useCallback } from 'react';
import { Box, Typography, CircularProgress, Alert, Stack } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { getFollowups } from '../api/followups.service';
import { getMyTeams } from '../api/teams.service';
import { Followup } from '../types/followup';
import { TeamMine } from '../types/team';
import FollowupTimeline from '../components/Seguimiento/FollowupTimeline';
import SummaryCard from '../components/Seguimiento/SummaryCard';
import { useAuth } from '../hooks/useAuth';

const SeguimientoPage: React.FC = () => {
  const { user: authUser } = useAuth();
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight') ?? undefined;
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [teams, setTeams] = useState<TeamMine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isParticipant = authUser?.roles?.some((r) => r === 'PARTICIPANT');
  const canCreate = !isParticipant;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [followupsData, myTeamsResult] = await Promise.all([
        getFollowups(),
        getMyTeams(),
      ]);
      setFollowups(followupsData);
      setTeams(myTeamsResult.data as TeamMine[]);
    } catch {
      setError('Error al cargar los datos de seguimiento.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
        Seguimiento
      </Typography>
      <Stack spacing={3}>
        {!isParticipant && <SummaryCard followups={followups} teams={teams} />}
        <FollowupTimeline
          followups={followups}
          teams={teams}
          onSuccess={fetchData}
          showAddButton={canCreate}
          highlightId={highlightId}
        />
      </Stack>
    </Box>
  );
};

export default SeguimientoPage;
