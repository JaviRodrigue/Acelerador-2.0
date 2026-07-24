import { useState, useEffect, useRef } from 'react';
import { Box, Typography, Paper, CircularProgress, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import MetricCard from '../../components/MetricCard';
import { getEdition } from '../../api/editions.service';
import {
  getDashboardData, getMentorAlerts, getUserParticipation, getTeamProgress,
  type MentorAlert, type UserParticipation, type TeamProgress, type OrgItem,
} from '../../api/dashboard.service';
import { getApiError } from '../../api/auth.service';
import type { Edition, EditionDetail } from '../../types/edition';

import { EditionProgress } from '../../components/Dashboard/EditionProgress';
import { MilestonesSection } from '../../components/Dashboard/MilestonesSection';
import { MilestoneBar } from '../../components/Dashboard/MilestoneBar';
import { TeamProgressTable } from '../../components/Dashboard/TeamProgressTable';
import { MentorAlertsTable } from '../../components/Dashboard/MentorAlertsTable';

export default function DashboardAdmin() {
  const [allEditions, setAllEditions] = useState<Edition[]>([]);
  const [orgs, setOrgs] = useState<OrgItem[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [selectedEditionId, setSelectedEditionId] = useState<string | ''>('');
  const [alerts, setAlerts] = useState<MentorAlert[]>([]);
  const [_participation, setParticipation] = useState<UserParticipation[]>([]);
  const [teamProgress, setTeamProgress] = useState<TeamProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const initialLoadDone = useRef(false);

  useEffect(() => {
    setLoading(true);
    getDashboardData()
      .then((dash) => {
        setAllEditions(dash.editions);
        setOrgs(dash.organizations);
        setDetail(dash.currentEditionDetail);
        const editionId = dash.currentEdition?.id;
        if (editionId) setSelectedEditionId(editionId);
        return Promise.all([
          getMentorAlerts(),
          getUserParticipation(editionId),
          getTeamProgress(editionId),
        ]);
      })
      .then(([mentorAlerts, userPart, teams]) => {
        setAlerts(mentorAlerts);
        setParticipation(userPart);
        setTeamProgress(teams);
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => {
        setLoading(false);
        initialLoadDone.current = true;
      });
  }, []);

  useEffect(() => {
    if (!initialLoadDone.current || !selectedEditionId) return;
    setError('');
    Promise.all([
      getEdition(selectedEditionId),
      getUserParticipation(selectedEditionId),
      getTeamProgress(selectedEditionId),
    ])
      .then(([editionDetail, userPart, teams]) => {
        setDetail(editionDetail);
        setParticipation(userPart);
        setTeamProgress(teams);
      })
      .catch((e) => setError(getApiError(e)));
  }, [selectedEditionId]);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Dashboard Administrador</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Resumen general del Acelerador</Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel>Edición</InputLabel>
          <Select value={selectedEditionId} label="Edición" onChange={(e) => setSelectedEditionId(e.target.value)}>
            {allEditions.map((ed) => <MenuItem key={ed.id} value={ed.id}>{ed.name}</MenuItem>)}
          </Select>
        </FormControl>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="ONGs activas" value={orgs.filter((o) => o.active).length} footer="Registradas" />
        <MetricCard label="Ediciones" value={allEditions.length} footer={detail?.name ?? '—'} />
        <MetricCard label="Participantes" value={detail?.participants.length ?? 0} footer="En edición" />
        <MetricCard label="Mentores" value={detail?.mentors.length ?? 0} footer="Asignados" />
        <MetricCard label="Proyectos" value={detail?.projects.length ?? 0} footer="En edición" />
        <MetricCard label="Equipos" value={detail?.teams.length ?? 0} footer="Creados" />
      </Box>

      {detail ? (
        <>
          <EditionProgress detail={detail} />

          <Box sx={{ display: 'flex', gap: 3, mb: 3, flexWrap: 'wrap' }}>
            <Paper variant="outlined" sx={{ flex: '1 1 360px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Próximos hitos</Typography>
              <MilestonesSection milestones={detail.milestones} />
            </Paper>
            <Paper variant="outlined" sx={{ flex: '1 1 280px', p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>Progreso de hitos</Typography>
              <MilestoneBar milestones={detail.milestones} />
            </Paper>
          </Box>

          <TeamProgressTable teams={teamProgress} />
          <MentorAlertsTable alerts={alerts} />
        </>
      ) : (
        !error && (
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography color="text.secondary">Seleccioná una edición para ver sus datos</Typography>
          </Paper>
        )
      )}
    </Box>
  );
}
