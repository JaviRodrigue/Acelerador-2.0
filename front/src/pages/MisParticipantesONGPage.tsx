import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip, TextField,
  FormControl, InputLabel, Select, MenuItem, InputAdornment, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Tooltip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Snackbar, Alert,
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon,
  Visibility, Notes as NotesIcon, History as HistoryIcon,
  ChevronLeft, ChevronRight,
} from '@mui/icons-material';
import MetricCard from '../components/MetricCard';
import { getActiveParticipants, updateParticipantMetrics, updateParticipantStatus } from '../api/participants.service';
import { getEditions } from '../api/editions.service';
import { getFollowups } from '../api/followups.service';
import type { Followup } from '../types/followup';
import { getApiError } from '../api/auth.service';
import type { ActiveParticipantResponse } from '../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../types/participant';
import type { Edition } from '../types/edition';

/**
 * Directorio completo de participantes de la ONG.
 * Muestra TODOS los participantes (aprobados, asignados, activos, finalizados)
 * con su equipo, proyecto, métricas y observaciones.
 */
export default function MisParticipantesONGPage() {
  const [participants, setParticipants] = useState<ActiveParticipantResponse[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const LIMIT = 20;

  // Filters & Pagination
  const [selectedEdition, setSelectedEdition] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState(1);

  // Modal & Action State
  const [selectedParticipant, setSelectedParticipant] = useState<ActiveParticipantResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingObs, setEditingObs] = useState('');
  const [editingStatus, setEditingStatus] = useState<string>('APPROVED');
  const [participantFollowups, setParticipantFollowups] = useState<Followup[]>([]);
  const [loadingFollowups, setLoadingFollowups] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getActiveParticipants(),
      getEditions().catch(() => []),
    ])
      .then(([parts, eds]) => {
        setParticipants(parts);
        setEditions(eds);
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  // Only show participants that passed validation (not REGISTERED/PENDING_VALIDATION/REJECTED)
  const postValidationParticipants = useMemo(() => {
    return participants.filter((p) =>
      ['APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED', 'INACTIVE'].includes(p.status)
    );
  }, [participants]);

  // Apply user filters on top
  const filteredParticipants = useMemo(() => {
    return postValidationParticipants.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
        const email = p.email.toLowerCase();
        const team = (p.teamName ?? '').toLowerCase();
        const project = (p.projectName ?? '').toLowerCase();
        if (!fullName.includes(q) && !email.includes(q) && !team.includes(q) && !project.includes(q)) {
          return false;
        }
      }
      if (selectedEdition !== 'ALL') {
        if (p.editionId !== selectedEdition) return false;
      }
      if (statusFilter !== 'ALL') {
        if (p.status !== statusFilter) return false;
      }
      return true;
    });
  }, [postValidationParticipants, searchQuery, selectedEdition, statusFilter]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedEdition, statusFilter]);

  const total = filteredParticipants.length;
  const totalPages = Math.ceil(total / LIMIT) || 1;

  const paginatedParticipants = useMemo(() => {
    return filteredParticipants.slice((page - 1) * LIMIT, (page - 1) * LIMIT + LIMIT);
  }, [filteredParticipants, page]);

  // Open Detail Modal
  const handleOpenDetailModal = async (p: ActiveParticipantResponse) => {
    setSelectedParticipant(p);
    setEditingObs(p.observations ?? '');
    setEditingStatus(p.status);
    setModalOpen(true);
    setLoadingFollowups(true);
    try {
      const data = await getFollowups();
      const userFollowups = data.filter(
        (f) => f.participantId === p.userId || f.participantId === p.participationId
      );
      setParticipantFollowups(userFollowups);
    } catch {
      setParticipantFollowups([]);
    } finally {
      setLoadingFollowups(false);
    }
  };

  // Save Observation & Status
  const handleSaveObservation = async () => {
    if (!selectedParticipant) return;
    setActionLoading(true);
    try {
      if (editingStatus !== selectedParticipant.status) {
        await updateParticipantStatus(selectedParticipant.participationId, editingStatus as any);
      }
      await updateParticipantMetrics(selectedParticipant.participationId, {
        observations: editingObs.trim() || undefined,
      });
      setSnackbar({ open: true, message: 'Información guardada correctamente', severity: 'success' });
      setParticipants((prev) =>
        prev.map((p) =>
          p.participationId === selectedParticipant.participationId
            ? { ...p, observations: editingObs.trim() || null, status: editingStatus as any }
            : p
        )
      );
      setModalOpen(false);
    } catch (e) {
      setSnackbar({ open: true, message: getApiError(e), severity: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  // Metrics
  const assigned = filteredParticipants.filter(p => p.status === 'ASSIGNED');
  const active = filteredParticipants.filter(p => p.status === 'ACTIVE');
  const withTeam = filteredParticipants.filter(p => !!p.teamName);
  const finished = filteredParticipants.filter(p => p.status === 'FINISHED');

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      {/* Title */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>
          Mis Participantes
        </Typography>
        <Typography variant="body1" sx={{ color: '#78909c' }}>
          Directorio completo de los participantes aprobados de tu organización
        </Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {/* Metric Cards */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="Total Aprobados" value={filteredParticipants.length} footer="En tu ONG" />
        <MetricCard label="Con Equipo Asignado" value={withTeam.length} footer="En un equipo de trabajo" footerColor="#6D28D9" />
        <MetricCard label="Sin Equipo Asignado" value={filteredParticipants.length - withTeam.length} footer="Pendientes de equipo" footerColor="#D97706" />
        <MetricCard label="Participando Activos" value={active.length} footer="En ejecución" footerColor="#16A34A" />
      </Box>

      {/* Filters */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3, bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterIcon sx={{ color: '#1a237e', fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>
            Filtros y Búsqueda
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por nombre, email, equipo o proyecto..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#94a3b8', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ bgcolor: '#f8fafc' }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel id="edition-select-label">Edición</InputLabel>
              <Select
                labelId="edition-select-label"
                value={selectedEdition}
                label="Edición"
                onChange={(e) => setSelectedEdition(e.target.value)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="ALL">Todas las ediciones</MenuItem>
                {editions.map((ed) => (
                  <MenuItem key={ed.id} value={ed.id}>
                    {ed.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-select-label">Estado</InputLabel>
              <Select
                labelId="status-select-label"
                value={statusFilter}
                label="Estado"
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="ALL">Todos los estados</MenuItem>
                <MenuItem value="APPROVED">Aprobado</MenuItem>
                <MenuItem value="ASSIGNED">Asignado a equipo</MenuItem>
                <MenuItem value="ACTIVE">Activo</MenuItem>
                <MenuItem value="FINISHED">Finalizado</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Participants Table */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3, bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>
            Directorio de Participantes ({filteredParticipants.length})
          </Typography>
        </Box>

        {filteredParticipants.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            No se encontraron participantes aprobados con los filtros seleccionados.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow sx={{ '& th': { fontWeight: 700, color: '#475569', py: 1.5 } }}>
                  <TableCell>Nombre y Apellido</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Edición</TableCell>
                  <TableCell>Equipo Asignado</TableCell>
                  <TableCell>Proyecto Asignado</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Asistencia</TableCell>
                  <TableCell>Participación</TableCell>
                  <TableCell>Observaciones</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedParticipants.map((p) => {
                  const generalColors = PARTICIPANT_STATUS_COLORS[p.status] ?? { bg: '#F1F5F9', color: '#475569' };
                  const initials = `${p.firstName?.[0] ?? ''}${p.lastName?.[0] ?? ''}`.toUpperCase();

                  return (
                    <TableRow key={p.participationId} hover sx={{ '& td': { py: 1.5 } }}>
                      {/* Nombre */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: '#3b82f6' }}>
                            {initials}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#0f172a' }}>
                            {p.firstName} {p.lastName}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Email */}
                      <TableCell sx={{ color: '#475569', fontSize: 13 }}>
                        {p.email}
                      </TableCell>

                      {/* Edición */}
                      <TableCell sx={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>
                        {p.editionName ?? '—'}
                      </TableCell>

                      {/* Equipo Asignado */}
                      <TableCell>
                        {p.teamName ? (
                          <Chip
                            label={p.teamName}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: '#93c5fd', color: '#1e40af', fontWeight: 600, fontSize: 11 }}
                          />
                        ) : (
                          <Chip
                            label="Sin equipo"
                            size="small"
                            sx={{ bgcolor: '#f1f5f9', color: '#94a3b8', fontSize: 11 }}
                          />
                        )}
                      </TableCell>

                      {/* Proyecto Asignado */}
                      <TableCell>
                        {p.projectName ? (
                          <Typography variant="body2" sx={{ fontWeight: 500, color: '#0f172a' }}>
                            {p.projectName}
                          </Typography>
                        ) : (
                          <Typography variant="caption" sx={{ color: '#94a3b8', fontStyle: 'italic' }}>
                            Sin proyecto
                          </Typography>
                        )}
                      </TableCell>

                      {/* Estado */}
                      <TableCell>
                        <Chip
                          label={PARTICIPANT_STATUS_LABELS[p.status] ?? p.status}
                          size="small"
                          sx={{ bgcolor: generalColors.bg, color: generalColors.color, fontWeight: 600, fontSize: 11 }}
                        />
                      </TableCell>

                      {/* Asistencia */}
                      <TableCell>
                        {p.attendance ? (
                          <Chip label={p.attendance} size="small" sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600, fontSize: 11 }} />
                        ) : (
                          <Typography variant="caption" color="text.secondary">Sin registros</Typography>
                        )}
                      </TableCell>

                      {/* Participación */}
                      <TableCell>
                        {p.participation ? (
                          <Chip label={p.participation} size="small" sx={{ bgcolor: '#f3e8ff', color: '#6b21a8', fontWeight: 600, fontSize: 11 }} />
                        ) : (
                          <Typography variant="caption" color="text.secondary">Sin registros</Typography>
                        )}
                      </TableCell>

                      {/* Observaciones */}
                      <TableCell>
                        {p.observations ? (
                          <Tooltip title={p.observations}>
                            <Typography
                              variant="body2"
                              sx={{
                                maxWidth: 150,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                color: '#475569',
                                fontSize: 13,
                                cursor: 'pointer',
                              }}
                            >
                              {p.observations}
                            </Typography>
                          </Tooltip>
                        ) : (
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            Sin observaciones
                          </Typography>
                        )}
                      </TableCell>

                      {/* Acciones */}
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                          <Tooltip title="Agregar / Editar Observación">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenDetailModal(p)}
                              sx={{ color: '#d97706' }}
                            >
                              <NotesIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver detalle completo">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenDetailModal(p)}
                              sx={{ color: '#2563eb' }}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {total > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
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

      {/* Detail Modal */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1a237e', borderBottom: '1px solid #e2e8f0' }}>
          Detalle del Participante
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          {selectedParticipant && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {/* Header Info */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 44, height: 44, bgcolor: '#2563eb', fontWeight: 700 }}>
                  {`${selectedParticipant.firstName?.[0] ?? ''}${selectedParticipant.lastName?.[0] ?? ''}`}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    {selectedParticipant.firstName} {selectedParticipant.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedParticipant.email}
                  </Typography>
                </Box>
              </Box>

              {/* Grid Detail */}
              <Grid container spacing={2} sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Edición</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.editionName ?? '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Organización</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.organizationName ?? '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Equipo Asignado</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.teamName ?? 'Sin equipo'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Proyecto Asignado</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.projectName ?? 'Sin proyecto'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel id="status-change-label">Estado</InputLabel>
                    <Select
                      labelId="status-change-label"
                      value={editingStatus}
                      label="Estado"
                      onChange={(e) => setEditingStatus(e.target.value)}
                    >
                      <MenuItem value="APPROVED">Aprobado</MenuItem>
                      <MenuItem value="ASSIGNED">Asignado a equipo</MenuItem>
                      <MenuItem value="ACTIVE">Participando activamente</MenuItem>
                      <MenuItem value="INACTIVE">Inactivo (Abandono)</MenuItem>
                      <MenuItem value="FINISHED">Finalizado</MenuItem>
                      <MenuItem value="REJECTED">Rechazado</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Asistencia</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.attendance ?? 'Sin registros'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Participación</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.participation ?? 'Sin registros'}</Typography>
                </Grid>
              </Grid>

              {/* Observaciones */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <NotesIcon fontSize="small" /> Observaciones de la ONG
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Escribe observaciones específicas sobre el alumno..."
                  value={editingObs}
                  onChange={(e) => setEditingObs(e.target.value)}
                />
              </Box>

              {/* Historial de Seguimiento */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HistoryIcon fontSize="small" /> Historial de Seguimiento del Mentor
                </Typography>
                {loadingFollowups ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : participantFollowups.length > 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 180, overflowY: 'auto', pr: 0.5 }}>
                    {participantFollowups.map((f) => (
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
                    No hay registros previos cargados por los mentores aún.
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: '1px solid #e2e8f0' }}>
          <Button onClick={() => setModalOpen(false)} disabled={actionLoading} sx={{ textTransform: 'none' }}>
            Cerrar
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveObservation}
            disabled={actionLoading}
            sx={{ bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' }, textTransform: 'none', fontWeight: 600 }}
          >
            {actionLoading ? 'Guardando...' : 'Guardar Observación'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
