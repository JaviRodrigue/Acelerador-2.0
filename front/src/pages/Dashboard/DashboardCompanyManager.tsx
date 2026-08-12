import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip, TextField,
  FormControl, InputLabel, Select, MenuItem, InputAdornment, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Tooltip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Alert,
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon,
  Visibility, History as HistoryIcon, Business as BusinessIcon,
  ChevronLeft, ChevronRight,
} from '@mui/icons-material';
import MetricCard from '../../components/MetricCard';
import { getMentors } from '../../api/mentors.service';
import { getEditions } from '../../api/editions.service';
import { getFollowups } from '../../api/followups.service';
import { getApiError } from '../../api/auth.service';
import type { EditionMentor } from '../../types/mentor';
import type { Edition } from '../../types/edition';
import type { Followup } from '../../types/followup';
import { MENTOR_STATUS_LABELS, MENTOR_STATUS_COLORS } from '../../types/mentor';

export default function DashboardCompanyManager() {
  const [mentors, setMentors] = useState<EditionMentor[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const LIMIT = 20;

  // Filters State
  const [selectedEditionId, setSelectedEditionId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState(1);

  // Modal State
  const [selectedMentor, setSelectedMentor] = useState<EditionMentor | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mentorFollowups, setMentorFollowups] = useState<Followup[]>([]);
  const [loadingFollowups, setLoadingFollowups] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getMentors(),
      getEditions().catch(() => []),
    ])
      .then(([mentorsData, edsData]) => {
        setMentors(mentorsData);
        setEditions(edsData);
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => setLoading(false));
  };

  // Determine if selected edition is finished
  const currentEditionObj = useMemo(() => {
    if (selectedEditionId === 'ALL') return null;
    return editions.find((e) => e.id === selectedEditionId) ?? null;
  }, [selectedEditionId, editions]);

  const isFinishedEdition = useMemo(() => {
    if (!currentEditionObj) return false;
    return ['FINISHED', 'ARCHIVED', 'CLOSING'].includes(currentEditionObj.status);
  }, [currentEditionObj]);

  // Filtered mentors list
  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      // Edition Filter
      if (selectedEditionId !== 'ALL' && m.editionId !== selectedEditionId) return false;
      // Status Filter
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const fullName = `${m.user?.firstName ?? ''} ${m.user?.lastName ?? ''}`.toLowerCase();
        const email = (m.user?.email ?? '').toLowerCase();
        const teamName = (m.teamAssignments?.[0]?.team?.name ?? '').toLowerCase();
        if (!fullName.includes(q) && !email.includes(q) && !teamName.includes(q)) return false;
      }
      return true;
    });
  }, [mentors, selectedEditionId, statusFilter, searchQuery]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [selectedEditionId, statusFilter, searchQuery]);

  const total = filteredMentors.length;
  const totalPages = Math.ceil(total / LIMIT) || 1;

  const paginatedMentors = useMemo(() => {
    return filteredMentors.slice((page - 1) * LIMIT, (page - 1) * LIMIT + LIMIT);
  }, [filteredMentors, page]);

  // Metrics calculation
  const metrics = useMemo(() => {
    const total = filteredMentors.length;
    const pending = filteredMentors.filter((m) => m.status === 'PENDING_VALIDATION').length;
    const approved = filteredMentors.filter((m) => ['APPROVED', 'ACTIVE', 'ASSIGNED'].includes(m.status)).length;
    const assignedToTeam = filteredMentors.filter((m) => (m.teamAssignments?.length ?? 0) > 0).length;
    const finished = filteredMentors.filter((m) => m.status === 'FINISHED').length;

    return { total, pending, approved, assignedToTeam, finished };
  }, [filteredMentors]);

  // Open Detail Modal
  const handleOpenDetailModal = async (m: EditionMentor) => {
    setSelectedMentor(m);
    setModalOpen(true);
    setLoadingFollowups(true);
    try {
      const data = await getFollowups();
      const userFollowups = data.filter((f) => f.authorId === m.userId || f.participantId === m.userId);
      setMentorFollowups(userFollowups);
    } catch {
      setMentorFollowups([]);
    } finally {
      setLoadingFollowups(false);
    }
  };

  const companyName = useMemo(() => {
    return mentors.find((m) => m.organization?.name)?.organization?.name ?? 'Empresa Partner';
  }, [mentors]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 350 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: { xs: 2, md: 3 } }}>
      {/* Header Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <BusinessIcon sx={{ fontSize: 36, color: '#1E3A8A' }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1E3A8A' }}>
              Panel de Monitoreo — {companyName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Acompañamiento e impacto del talento de su empresa en el Acelerador.
            </Typography>
          </Box>
        </Box>
        {isFinishedEdition && (
          <Chip label="Edición Finalizada / Acceso Histórico" color="secondary" sx={{ fontWeight: 700 }} />
        )}
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {/* PASO 1: Controles y Filtros */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: '#ffffff' }}>
        <Grid container spacing={2} alignItems="center">
          {/* Search Query */}
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar mentor, email o equipo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* Edition Selector */}
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Edición</InputLabel>
              <Select
                value={selectedEditionId}
                label="Edición"
                onChange={(e) => setSelectedEditionId(e.target.value)}
              >
                <MenuItem value="ALL">Todas las ediciones</MenuItem>
                {editions.map((ed) => (
                  <MenuItem key={ed.id} value={ed.id}>
                    {ed.name} ({ed.status === 'FINISHED' ? 'Finalizada' : ed.status})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Status Filter */}
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Estado de Validación / Pipeline</InputLabel>
              <Select
                value={statusFilter}
                label="Estado de Validación / Pipeline"
                onChange={(e) => setStatusFilter(e.target.value)}
                startAdornment={
                  <InputAdornment position="start">
                    <FilterIcon fontSize="small" />
                  </InputAdornment>
                }
              >
                <MenuItem value="ALL">Todos los estados</MenuItem>
                <MenuItem value="PENDING_VALIDATION">Pendientes de validación por Admin</MenuItem>
                <MenuItem value="APPROVED">Aprobados</MenuItem>
                <MenuItem value="ASSIGNED">Asignados a equipo</MenuItem>
                <MenuItem value="ACTIVE">Activos</MenuItem>
                <MenuItem value="FINISHED">Finalizados</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* PASO 2: Tarjetas de Métricas Dinámicas */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            label={isFinishedEdition ? "Total Mentores Participantes" : "Total Mentores Convocados"}
            value={metrics.total}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            label={isFinishedEdition ? "Equipos Mentoreados" : "Pendientes Aprobación Admin"}
            value={isFinishedEdition ? metrics.assignedToTeam : metrics.pending}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            label={isFinishedEdition ? "Proyectos Acompañados" : "Mentores Aprobados / Activos"}
            value={isFinishedEdition ? metrics.assignedToTeam : metrics.approved}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            label={isFinishedEdition ? "Mentores Finalizados" : "Asignados a Equipos"}
            value={isFinishedEdition ? metrics.finished : metrics.assignedToTeam}
          />
        </Grid>
      </Grid>

      {/* PASO 3: Tabla Principal (10 Columnas de Solo Lectura) */}
      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: '#ffffff' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0', bgcolor: '#f8fafc' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1E3A8A' }}>
            {isFinishedEdition ? "Vista B — Historial de Impacto Post-Cierre" : "Vista A — Mis Mentores (Edición Activa)"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {isFinishedEdition
              ? "Información consolidada de proyectos, equipos y participantes acompañados por mentores de la empresa."
              : "Estado de validación por Admin, asignación a equipos y pipeline operativo de sus mentores."}
          </Typography>
        </Box>

        {filteredMentors.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="text.secondary">No se encontraron mentores de su empresa para los filtros seleccionados.</Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Nombre y Apellido</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Edición</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Estado Validación (Admin)</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Equipo Asignado</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Proyecto Asignado</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Estado General</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Alumnos del Equipo</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Rol</TableCell>
                  <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedMentors.map((m) => {
                  const user = m.user;
                  const statusCfg = MENTOR_STATUS_COLORS[m.status] ?? { bg: '#F1F5F9', color: '#475569' };
                  const statusLabel = MENTOR_STATUS_LABELS[m.status] ?? m.status;
                  const teamObj = m.teamAssignments?.[0]?.team;
                  const teamName = teamObj?.name ?? 'Sin asignar';
                  const projectTitle = teamObj?.project?.title ?? '—';
                  const teamParticipants = teamObj?.participants ?? [];

                  return (
                    <TableRow key={m.id} hover>
                      {/* Nombre */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#1E3A8A', fontSize: 13, fontWeight: 700 }}>
                            {`${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
                            {user?.firstName} {user?.lastName}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Email */}
                      <TableCell sx={{ color: '#475569', fontSize: 13 }}>{user?.email}</TableCell>

                      {/* Edición */}
                      <TableCell sx={{ fontSize: 13 }}>{m.edition?.name ?? 'Acelerador 2026'}</TableCell>

                      {/* Estado Validación Admin */}
                      <TableCell>
                        <Chip
                          label={statusLabel}
                          size="small"
                          sx={{ bgcolor: statusCfg.bg, color: statusCfg.color, fontWeight: 700, fontSize: 11 }}
                        />
                      </TableCell>

                      {/* Equipo Asignado */}
                      <TableCell>
                        <Chip
                          label={teamName}
                          size="small"
                          variant={teamName === 'Sin asignar' ? 'outlined' : 'filled'}
                          sx={{ bgcolor: teamName === 'Sin asignar' ? undefined : '#dbeafe', color: teamName === 'Sin asignar' ? '#64748b' : '#1d4ed8', fontWeight: 600 }}
                        />
                      </TableCell>

                      {/* Proyecto Asignado */}
                      <TableCell sx={{ fontSize: 13, maxWidth: 180 }}>{projectTitle}</TableCell>

                      {/* Estado General */}
                      <TableCell>
                        <Chip
                          label={statusLabel}
                          size="small"
                          sx={{ bgcolor: statusCfg.bg, color: statusCfg.color, fontWeight: 600, fontSize: 11 }}
                        />
                      </TableCell>

                      {/* Alumnos del Equipo */}
                      <TableCell sx={{ fontSize: 12, color: '#475569' }}>
                        {teamParticipants.length > 0
                          ? teamParticipants.map((tp) => `${tp.participant?.user?.firstName ?? ''}`).join(', ')
                          : '—'}
                      </TableCell>

                      {/* Rol */}
                      <TableCell sx={{ fontSize: 13 }}>
                        <Chip label="Mentor" size="small" sx={{ bgcolor: '#e0e7ff', color: '#3730a3', fontWeight: 600 }} />
                      </TableCell>

                      {/* Acciones: Ver Detalle (Solo Lectura) */}
                      <TableCell align="center">
                        <Tooltip title="Ver ficha completa y seguimiento (Solo Lectura)">
                          <IconButton size="small" onClick={() => handleOpenDetailModal(m)} sx={{ color: '#2563eb' }}>
                            <Visibility fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {total > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3, pb: 2 }}>
            <IconButton
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft />
            </IconButton>
            <Typography variant="body2" sx={{ color: '#64748B' }}>
              Página {page} de {totalPages} ({total} usuarios)
            </Typography>
            <IconButton
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight />
            </IconButton>
          </Box>
        )}
      </Paper>

      {/* PASO 4: Dialog Modal para Ver Ficha del Colaborador (Solo Lectura) */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1E3A8A', borderBottom: '1px solid #e2e8f0' }}>
          Ficha del Mentor (Acompañamiento Institucional)
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          {selectedMentor && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Header Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 48, height: 48, bgcolor: '#1E3A8A', fontWeight: 700 }}>
                  {`${selectedMentor.user?.firstName?.[0] ?? ''}${selectedMentor.user?.lastName?.[0] ?? ''}`}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    {selectedMentor.user?.firstName} {selectedMentor.user?.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedMentor.user?.email}
                  </Typography>
                </Box>
              </Box>

              {/* Grid Detail */}
              <Grid container spacing={2} sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Empresa</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedMentor.organization?.name ?? 'DataForGood'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Estado Validación (Admin)</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#2563eb' }}>
                    {MENTOR_STATUS_LABELS[selectedMentor.status] ?? selectedMentor.status}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Equipo Asignado</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedMentor.teamAssignments?.[0]?.team?.name ?? 'Sin asignar'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Proyecto Acompañado</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedMentor.teamAssignments?.[0]?.team?.project?.title ?? 'Sin proyecto'}
                  </Typography>
                </Grid>
              </Grid>

              {/* Historial Cronológico de Registros del Mentor */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1E3A8A', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HistoryIcon fontSize="small" /> Actividad y Registros de Seguimiento
                </Typography>
                {loadingFollowups ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : mentorFollowups.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 180, overflowY: 'auto', pr: 0.5 }}>
                    {mentorFollowups.map((f) => (
                      <Box key={f.id} sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 1.5, border: '1px solid #e2e8f0' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
                            Por {f.authorName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(f.createdAt).toLocaleString()}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ color: '#475569', fontSize: 13 }}>
                          {f.content}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic', display: 'block', mt: 0.5 }}>
                    No hay registros o actividad de seguimiento reciente.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={() => setModalOpen(false)} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
