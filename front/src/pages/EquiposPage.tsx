import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Box, Typography, Grid, CircularProgress, Alert, Button,
  FormControl, InputLabel, Select, MenuItem,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, TablePagination, LinearProgress,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import TeamCard from '../components/equipos/TeamCard';
import { getTeams, getMyTeams, createTeam, updateTeam, deleteTeam } from '../api/teams.service';
import { getCurrentEdition, getEditions } from '../api/editions.service';
import { getApiError } from '../api/auth.service';
import type { Team, TeamMine, TeamStatus, CreateTeamDto, UpdateTeamDto as UpdateTeamDtoType } from '../types/team';
import { TEAM_STATUS_LABELS } from '../types/team';
import type { Edition } from '../types/edition';

const TEAM_STATUS_CFG: Record<TeamStatus, { bg: string; color: string }> = {
  FORMING:     { bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:      { bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:    { bg: '#F1F5F9', color: '#475569' },
};

const TEAM_ALLOWED_TRANSITIONS: Record<TeamStatus, TeamStatus[]> = {
  FORMING:     ['ACTIVE'],
  ACTIVE:      ['FINISHED'],
  FINISHED:    [],
};

const mapTeamMineToTeam = (tm: TeamMine): Team => ({
  id: tm.id,
  name: tm.name,
  status: tm.status,
  editionId: '',
  project: tm.project ? { id: tm.project.id, title: tm.project.title } : null,
  participantCount: tm.participants.length,
  createdAt: new Date().toISOString(),
});

const EquiposPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ADMIN');
  const isParticipant = user?.roles?.includes('PARTICIPANT');
  const isMentor = user?.roles?.includes('MENTOR');

  const [teams, setTeams] = useState<Team[]>([]);
  const [myTeams, setMyTeams] = useState<TeamMine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(9);
  const [total, setTotal] = useState(0);

  const [editions, setEditions] = useState<Edition[]>([]);
  const [selectedEditionId, setSelectedEditionId] = useState<string>('');
  const selectedEdition = editions.find(e => e.id === selectedEditionId);

  // Create/Edit team dialog
  const [teamDialogOpen, setTeamDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [teamForm, setTeamForm] = useState({ name: '' });
  const [teamStatus, setTeamStatus] = useState<TeamStatus>('FORMING');
  const [teamSubmitting, setTeamSubmitting] = useState(false);

  // Delete team
  const [deleteTeamTarget, setDeleteTeamTarget] = useState<Team | null>(null);

  // Load editions & current edition
  useEffect(() => {
    const init = async () => {
      try {
        const [eds, current] = await Promise.all([
          getEditions(),
          getCurrentEdition().catch(() => null),
        ]);
        setEditions(eds);
        if (current) {
          setSelectedEditionId(current.id);
        }
      } catch {
        // non-critical
      }
    };
    init();
  }, []);

  // Load teams when edition filter changes
  const loadTeams = useCallback(async (editionId: string, currentPage: number, currentPageSize: number) => {
    setLoading(true);
    setError(null);
    try {
      if (isParticipant || isMentor) {
        const result = await getMyTeams({ page: currentPage + 1, limit: currentPageSize });
        setMyTeams(result.data);
        setTotal(result.total);
      } else {
        const result = await getTeams({ editionId: editionId || undefined, page: currentPage + 1, limit: currentPageSize });
        setTeams(result.data);
        setTotal(result.total);
      }
    } catch (err) {
      setError('Error al cargar los equipos.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isParticipant, isMentor]);

  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (initialLoadDone.current) {
      setPage(0);
      loadTeams(selectedEditionId, 0, rowsPerPage);
    }
  }, [loadTeams, selectedEditionId, rowsPerPage]);

  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadTeams(selectedEditionId, page, rowsPerPage);
    }
  }, [selectedEditionId]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
    loadTeams(selectedEditionId, newPage, rowsPerPage);
  };

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value, 10);
    setRowsPerPage(newSize);
    setPage(0);
    loadTeams(selectedEditionId, 0, newSize);
  };

  // ─── Team CRUD handlers ───

  const openCreateTeam = () => {
    setTeamForm({ name: '' });
    setTeamDialogOpen('create');
  };

  const openEditTeam = (t: Team) => {
    setEditingTeam(t);
    setTeamForm({ name: t.name });
    setTeamStatus(t.status);
    setTeamDialogOpen('edit');
  };

  const handleSubmitTeam = async () => {
    if (!teamForm.name) return;
    setTeamSubmitting(true);
    try {
      if (teamDialogOpen === 'create') {
        const dto: CreateTeamDto = { name: teamForm.name, editionId: selectedEditionId };
        await createTeam(dto);
      } else if (teamDialogOpen === 'edit' && editingTeam) {
        const dto: UpdateTeamDtoType = { name: teamForm.name, status: teamStatus };
        await updateTeam(editingTeam.id, dto);
      }
      setTeamDialogOpen(null);
      setEditingTeam(null);
      loadTeams(selectedEditionId, page, rowsPerPage);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setTeamSubmitting(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!deleteTeamTarget) return;
    try {
      await deleteTeam(deleteTeamTarget.id);
      setDeleteTeamTarget(null);
      loadTeams(selectedEditionId, page, rowsPerPage);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  // ─── Team members handlers ─── (moved to TeamDetailPage)

  // ─── Render ───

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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          {(isParticipant || isMentor) ? 'Mis Equipos' : 'Equipos'}
        </Typography>
        {isAdmin && selectedEdition?.status === 'TEAM_FORMING' && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreateTeam}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Crear equipo
          </Button>
        )}
      </Box>

      {!isParticipant && !isMentor && editions.length > 0 && (
        <FormControl size="small" sx={{ mb: 3, minWidth: 240 }}>
          <InputLabel>Edición</InputLabel>
          <Select
            value={selectedEditionId}
            label="Edición"
            onChange={e => setSelectedEditionId(e.target.value)}
          >
            <MenuItem value="">Todas las ediciones</MenuItem>
            {editions.map(e => (
              <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      <Box sx={{ position: 'relative' }}>
        {loading && (
          (isParticipant || isMentor) ? myTeams.length > 0 : teams.length > 0
        ) && (
          <LinearProgress sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 }} />
        )}

        {(isParticipant || isMentor) ? (
          <Grid container spacing={3}>
            {myTeams.map(team => (
              <Grid item xs={12} sm={6} md={4} key={team.id}>
                <TeamCard team={mapTeamMineToTeam(team)} />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Grid container spacing={3}>
            {teams.map(team => (
              <Grid item xs={12} sm={6} md={4} key={team.id}>
                <TeamCard
                  team={team}
                  onEdit={isAdmin ? () => openEditTeam(team) : undefined}
                  onDelete={isAdmin ? () => setDeleteTeamTarget(team) : undefined}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {!loading && (isParticipant || isMentor) && myTeams.length === 0 && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          Todavía no tenés un equipo asignado. Esperá a que un administrador te asigne a uno.
        </Typography>
      )}

      {!loading && !isParticipant && !isMentor && teams.length === 0 && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No hay equipos disponibles
        </Typography>
      )}

      {total > rowsPerPage && (
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[6, 9, 12, 18]}
          labelRowsPerPage="Equipos por página"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
          sx={{ mt: 2 }}
        />
      )}

      {/* ─── Create/Edit Team Dialog ─── */}
      <Dialog open={!!teamDialogOpen} onClose={() => { setTeamDialogOpen(null); setEditingTeam(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{teamDialogOpen === 'create' ? 'Crear equipo' : 'Editar equipo'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Nombre del equipo"
              value={teamForm.name}
              onChange={e => setTeamForm(f => ({ ...f, name: e.target.value }))}
              fullWidth
              required
              autoFocus
            />
            {teamDialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={teamStatus}
                  label="Estado"
                  onChange={e => setTeamStatus(e.target.value as TeamStatus)}
                >
                  {(editingTeam ? TEAM_ALLOWED_TRANSITIONS[editingTeam.status] ?? [] : Object.keys(TEAM_STATUS_CFG) as TeamStatus[]).map(key => (
                    <MenuItem key={key} value={key}>{TEAM_STATUS_LABELS[key]}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setTeamDialogOpen(null); setEditingTeam(null); }}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitTeam} disabled={teamSubmitting || !teamForm.name}>
            {teamSubmitting ? 'Guardando...' : teamDialogOpen === 'create' ? 'Crear' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── Delete Team Dialog ─── */}
      <Dialog open={!!deleteTeamTarget} onClose={() => setDeleteTeamTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar equipo</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Eliminar el equipo <strong>{deleteTeamTarget?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTeamTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteTeam}>Eliminar</Button>
        </DialogActions>
      </Dialog>


    </Box>
  );
};

export default EquiposPage;
