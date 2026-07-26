import { useState, useEffect } from 'react';
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  Card, CardContent, IconButton, CircularProgress, Avatar, Chip
} from '@mui/material';
import { MoreVert, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { getFilteredUsers } from '../api/users.service';
import { getApiError } from '../api/auth.service';
import { UserFilterResponse, UserRole } from '../types/user';
import { getEditionHistory, getCurrentEdition } from '../api/editions.service';
import { EditionHistoryItem } from '../types/edition';
import { getTeams } from '../api/teams.service';
import { Team } from '../types/team';

export default function ParticipantesPage() {
  const [users, setUsers] = useState<UserFilterResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [teamId, setTeamId] = useState('');
  const [teams, setTeams] = useState<Team[]>([]);
  const [editions, setEditions] = useState<EditionHistoryItem[]>([]);
  const [selectedEdition, setSelectedEdition] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 20;

  const loadUsers = async (p: number, editionId?: string, teamId?: string) => {
    try {
      setError('');
      setLoading(true);
      const result = await getFilteredUsers({
        page: p,
        limit,
        search,
        role: UserRole.PARTICIPANT,
        editionId: editionId || selectedEdition,
        teamId: teamId || undefined,
      });
      setUsers(result.data);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };
  
  const loadTeams = async (editionId: string) => {
    try {
      const teamResult = await getTeams({ editionId });
      setTeams(teamResult.data);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  useEffect(() => {
    Promise.all([
      getEditionHistory(1, 100),
      getCurrentEdition().catch(() => null),
    ])
      .then(([eds, current]) => {
        setEditions(eds.data);
        const currentEditionId = current?.id || eds.data[0]?.id || '';
        setSelectedEdition(currentEditionId);
        loadUsers(1, currentEditionId);
        loadTeams(currentEditionId);
      })
      .catch(e => {
        setError(getApiError(e));
        setLoading(false);
      });
  }, []);
  
  useEffect(() => {
    loadUsers(1);
  }, [search]);
  
  const handleEditionChange = (e: any) => {
    const editionId = e.target.value;
    setSelectedEdition(editionId);
    setTeamId('');
    loadUsers(1, editionId);
    loadTeams(editionId);
  };
  
  const handleTeamChange = (e: any) => {
    const teamId = e.target.value;
    setTeamId(teamId);
    loadUsers(1, selectedEdition, teamId);
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>Participantes</Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar por nombre o email..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 240, bgcolor: '#fff' }}
        />
        <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff' }}>
          <InputLabel>Edición</InputLabel>
          <Select value={selectedEdition} label="Edición" onChange={handleEditionChange}>
            {editions.map(e => (
              <MenuItem key={e.id} value={e.id}>{e.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff' }}>
          <InputLabel>Equipo</InputLabel>
          <Select value={teamId} label="Equipo" onChange={handleTeamChange}>
            <MenuItem value="">Todos</MenuItem>
            {teams.map(t => (
              <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {users.map(user => (
              <Card
                key={user.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid #E2E8F0',
                  bgcolor: '#fff',
                }}
              >
                <Avatar src={user.avatarUrl || ''} sx={{ mr: 2 }} />
                <CardContent sx={{ flex: 1, py: 0 }}>
                  <Typography sx={{ fontWeight: 700, color: '#0F172A', fontSize: '1rem' }}>
                    {user.firstName} {user.lastName}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748B', mt: 0.5 }}>
                    {user.email}
                  </Typography>
                </CardContent>
                <Chip label={user.team ? user.team.name : 'Sin equipo'} size="small" sx={{ mr: 1 }}/>
                <IconButton>
                  <MoreVert />
                </IconButton>
              </Card>
            ))}
            {users.length === 0 && (
              <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                No se encontraron participantes
              </Typography>
            )}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
              <IconButton
                disabled={page <= 1}
                onClick={() => loadUsers(page - 1)}
              >
                <ChevronLeft />
              </IconButton>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                Página {page} de {totalPages}
              </Typography>
              <IconButton
                disabled={page >= totalPages}
                onClick={() => loadUsers(page + 1)}
              >
                <ChevronRight />
              </IconButton>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
