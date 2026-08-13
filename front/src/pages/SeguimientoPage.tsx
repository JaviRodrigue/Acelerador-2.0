import React, { useEffect, useState, useCallback } from 'react';
import { Box, Typography, CircularProgress, Alert, Stack, Tabs, Tab } from '@mui/material';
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
  const [tabIndex, setTabIndex] = useState(0);

  const isParticipant = authUser?.roles?.some((r) => r === 'PARTICIPANT');
  const canCreate = authUser?.roles?.some((r) => r === 'ADMIN' || r === 'MENTOR');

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
      if (highlightId && isParticipant) {
        const target = followupsData.find((f) => f.id === highlightId);
        if (target && !target.participantId) {
          setTabIndex(1);
        }
      }
    } catch {
      setError('Error al cargar los datos de seguimiento.');
    } finally {
      setLoading(false);
    }
  }, [highlightId, isParticipant]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
  };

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

  const personalFollowups = followups.filter(f => f.participantId === authUser?.id);
  const teamFollowups = followups.filter(f => !f.participantId);

  const displayFollowups = isParticipant 
    ? (tabIndex === 0 ? personalFollowups : teamFollowups) 
    : followups;

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold' }}>
        Seguimiento
      </Typography>
      
      <Stack spacing={3}>
        {!isParticipant && <SummaryCard followups={followups} />}
        
        {isParticipant && (
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabIndex} onChange={handleTabChange} aria-label="seguimiento tabs">
              <Tab label="Mis Observaciones" />
              <Tab label="Observaciones del Equipo" />
            </Tabs>
          </Box>
        )}
        
        <FollowupTimeline
          followups={displayFollowups}
          teams={teams}
          onSuccess={fetchData}
          showAddButton={canCreate}
          highlightId={highlightId}
          currentUserId={authUser?.id}
          currentUserRoles={authUser?.roles ?? []}
        />
      </Stack>
    </Box>
  );
};

export default SeguimientoPage;
