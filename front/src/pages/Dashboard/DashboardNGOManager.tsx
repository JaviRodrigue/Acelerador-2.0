import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip, TextField,
  FormControl, InputLabel, Select, MenuItem, InputAdornment, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Avatar, Tooltip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Snackbar, Alert,
} from '@mui/material';
import {
  Search as SearchIcon, FilterList as FilterIcon, CheckCircle, Cancel,
  Visibility, Edit as EditIcon, Notes as NotesIcon, History as HistoryIcon,
} from '@mui/icons-material';
import MetricCard from '../../components/MetricCard';
import { getActiveParticipants, updateParticipantStatus, updateParticipantMetrics } from '../../api/participants.service';
import { getDashboardData } from '../../api/dashboard.service';
import { getEditions } from '../../api/editions.service';
import { getFollowups } from '../../api/followups.service';
import type { Followup } from '../../types/followup';
import { getApiError } from '../../api/auth.service';
import type { ActiveParticipantResponse } from '../../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../../types/participant';
import type { Edition, EditionDetail } from '../../types/edition';

export default function DashboardNGOManager() {
  const [participants, setParticipants] = useState<ActiveParticipantResponse[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters State (Paso 1)
  const [selectedEdition, setSelectedEdition] = useState<string>('ALL');
  const [validationFilter, setValidationFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal & Action State (Paso 4)
  const [selectedParticipant, setSelectedParticipant] = useState<ActiveParticipantResponse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingObs, setEditingObs] = useState('');
  const [participantFollowups, setParticipantFollowups] = useState<Followup[]>([]);
  const [loadingFollowups, setLoadingFollowups] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getActiveParticipants(),
      getDashboardData(),
      getEditions().catch(() => []),
    ])
      .then(([parts, dash, eds]) => {
        setParticipants(parts);
        setDetail(dash.currentEditionDetail);
        setEditions(eds);
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Participants calculation (Paso 1)
  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      // 1. Search Query Filter (Nombre o Email)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
        const email = p.email.toLowerCase();
        if (!fullName.includes(q) && !email.includes(q)) {
          return false;
        }
      }

      // 2. Edition Filter
      if (selectedEdition !== 'ALL') {
        if (p.editionId !== selectedEdition && p.editionName !== selectedEdition) {
          return false;
        }
      }

      // 3. Validation Status Filter (Pendiente, Aprobado, Rechazado)
      if (validationFilter !== 'ALL') {
        const isApproved = ['APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED', 'INACTIVE'].includes(p.status);
        const isPending = ['REGISTERED', 'PENDING_VALIDATION'].includes(p.status);
        const isRejected = p.status === 'REJECTED';

        if (validationFilter === 'PENDING' && !isPending) return false;
        if (validationFilter === 'APPROVED' && !isApproved) return false;
        if (validationFilter === 'REJECTED' && !isRejected) return false;
      }

      // 4. General Status Filter
      if (statusFilter !== 'ALL') {
        if (p.status !== statusFilter) return false;
      }

      return true;
    });
  }, [participants, searchQuery, selectedEdition, validationFilter, statusFilter]);

  // Quick Approve / Reject Action (Paso 4)
  const handleQuickStatusUpdate = async (participationId: string, newStatus: 'APPROVED' | 'REJECTED') => {
    setActionLoading(true);
    try {
      await updateParticipantStatus(participationId, newStatus);
      setSnackbar({
        open: true,
        message: newStatus === 'APPROVED' ? 'Participante aprobado exitosamente' : 'Participante rechazado',
        severity: 'success',
      });
      setParticipants((prev) =>
        prev.map((p) => (p.participationId === participationId ? { ...p, status: newStatus } : p))
      );
    } catch (e) {
      setSnackbar({ open: true, message: getApiError(e), severity: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  // Open Detail / Observation Modal (Paso 4)
  const handleOpenDetailModal = async (p: ActiveParticipantResponse) => {
    setSelectedParticipant(p);
    setEditingObs(p.observations ?? '');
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

  // Save Observation (Paso 4)
  const handleSaveObservation = async () => {
    if (!selectedParticipant) return;
    setActionLoading(true);
    try {
      await updateParticipantMetrics(selectedParticipant.participationId, {
        observations: editingObs.trim() || undefined,
      });
      setSnackbar({ open: true, message: 'Observación guardada correctamente', severity: 'success' });
      setParticipants((prev) =>
        prev.map((p) =>
          p.participationId === selectedParticipant.participationId
            ? { ...p, observations: editingObs.trim() || null }
            : p
        )
      );
      try {
        const data = await getFollowups();
        const userFollowups = data.filter(
          (f) => f.participantId === selectedParticipant.userId || f.participantId === selectedParticipant.participationId
        );
        setParticipantFollowups(userFollowups);
      } catch {
        // ignore
      }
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

  // Dynamic Metric Calculations (Paso 2)
  const approved = filteredParticipants.filter(p => p.status === 'APPROVED' || p.status === 'ASSIGNED' || p.status === 'ACTIVE' || p.status === 'FINISHED');
  const pending = filteredParticipants.filter(p => p.status === 'REGISTERED' || p.status === 'PENDING_VALIDATION');
  const rejected = filteredParticipants.filter(p => p.status === 'REJECTED' || p.status === 'INACTIVE');

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      {/* Title & Current Edition */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Panel de ONG</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Gestión y seguimiento de participantes de tu organización</Typography>
        </Box>
        <Chip
          label={detail?.name ? `Edición Activa: ${detail.name}` : 'Edición en Curso'}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 700, fontSize: 13, borderColor: '#1a237e', color: '#1a237e' }}
        />
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {/* PASO 2: Metric Cards (filtered dynamically) */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="Participantes totales" value={filteredParticipants.length} footer="En tu ONG" />
        <MetricCard label="Aprobados" value={approved.length} footer="Validados" />
        <MetricCard label="Pendientes" value={pending.length} footer="Por validar" footerColor="#D97706" />
        <MetricCard label="Rechazados / Inactivos" value={rejected.length} footer="No aprobados" footerColor="#DC2626" />
      </Box>

      {/* PASO 1: Header de Filtros y Búsqueda */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3, bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterIcon sx={{ color: '#1a237e', fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>
            Filtros y Búsqueda
          </Typography>
        </Box>

        <Grid container spacing={2}>
          {/* Buscador por Nombre / Email */}
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por nombre o email..."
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

          {/* Selector de Edición */}
          <Grid item xs={12} sm={6} md={3}>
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

          {/* Filtro por Estado de Validación */}
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel id="validation-select-label">Estado Validación</InputLabel>
              <Select
                labelId="validation-select-label"
                value={validationFilter}
                label="Estado Validación"
                onChange={(e) => setValidationFilter(e.target.value)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="ALL">Todos los estados</MenuItem>
                <MenuItem value="PENDING">Pendiente de validación</MenuItem>
                <MenuItem value="APPROVED">Aprobado</MenuItem>
                <MenuItem value="REJECTED">Rechazado</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Filtro por Estado General */}
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-select-label">Estado General</InputLabel>
              <Select
                labelId="status-select-label"
                value={statusFilter}
                label="Estado General"
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ bgcolor: '#f8fafc' }}
              >
                <MenuItem value="ALL">Todos los estados generales</MenuItem>
                <MenuItem value="REGISTERED">Registrado</MenuItem>
                <MenuItem value="APPROVED">Aprobado</MenuItem>
                <MenuItem value="ASSIGNED">Asignado a equipo</MenuItem>
                <MenuItem value="ACTIVE">Activo</MenuItem>
                <MenuItem value="FINISHED">Finalizado</MenuItem>
                <MenuItem value="REJECTED">Rechazado</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* PASO 3 y 4: Tabla Principal "Mis Participantes" con Acciones */}
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3, bgcolor: '#ffffff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>
            Mis Participantes ({filteredParticipants.length})
          </Typography>
        </Box>

        {filteredParticipants.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            No se encontraron participantes que coincidan con los filtros aplicados.
          </Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow sx={{ '& th': { fontWeight: 700, color: '#475569', py: 1.5 } }}>
                  <TableCell>1. Nombre y Apellido</TableCell>
                  <TableCell>2. Email</TableCell>
                  <TableCell>3. Edición</TableCell>
                  <TableCell>4. Est. Validación</TableCell>
                  <TableCell>5. Equipo Asignado</TableCell>
                  <TableCell>6. Proyecto Asignado</TableCell>
                  <TableCell>7. Estado General</TableCell>
                  <TableCell>8. Asistencia</TableCell>
                  <TableCell>9. Participación</TableCell>
                  <TableCell>10. Observaciones</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredParticipants.map((p) => {
                  const generalColors = PARTICIPANT_STATUS_COLORS[p.status] ?? { bg: '#F1F5F9', color: '#475569' };

                  // Validación ONG
                  let valLabel = 'Pendiente';
                  let valColor = { bg: '#FEF3C7', color: '#D97706' };
                  const isPendingValidation = p.status === 'REGISTERED' || p.status === 'PENDING_VALIDATION';
                  if (['APPROVED', 'ASSIGNED', 'ACTIVE', 'FINISHED', 'INACTIVE'].includes(p.status)) {
                    valLabel = 'Aprobado';
                    valColor = { bg: '#DCFCE7', color: '#16A34A' };
                  } else if (p.status === 'REJECTED') {
                    valLabel = 'Rechazado';
                    valColor = { bg: '#FEE2E2', color: '#DC2626' };
                  }

                  const initials = `${p.firstName?.[0] ?? ''}${p.lastName?.[0] ?? ''}`.toUpperCase();

                  return (
                    <TableRow key={p.participationId} hover sx={{ '& td': { py: 1.5 } }}>
                      {/* 1. Nombre y Apellido */}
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

                      {/* 2. Email */}
                      <TableCell sx={{ color: '#475569', fontSize: 13 }}>
                        {p.email}
                      </TableCell>

                      {/* 3. Edición */}
                      <TableCell sx={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>
                        {p.editionName ?? '—'}
                      </TableCell>

                      {/* 4. Estado de Validación */}
                      <TableCell>
                        <Chip
                          label={valLabel}
                          size="small"
                          sx={{ bgcolor: valColor.bg, color: valColor.color, fontWeight: 700, fontSize: 11 }}
                        />
                      </TableCell>

                      {/* 5. Equipo Asignado */}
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

                      {/* 6. Proyecto Asignado */}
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

                      {/* 7. Estado General */}
                      <TableCell>
                        <Chip
                          label={PARTICIPANT_STATUS_LABELS[p.status] ?? p.status}
                          size="small"
                          sx={{ bgcolor: generalColors.bg, color: generalColors.color, fontWeight: 600, fontSize: 11 }}
                        />
                      </TableCell>

                      {/* 8. Asistencia */}
                      <TableCell>
                        {p.attendance ? (
                          <Chip label={p.attendance} size="small" sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600, fontSize: 11 }} />
                        ) : (
                          <Typography variant="caption" color="text.secondary">Sin registros</Typography>
                        )}
                      </TableCell>

                      {/* 9. Participación General */}
                      <TableCell>
                        {p.participation ? (
                          <Chip label={p.participation} size="small" sx={{ bgcolor: '#f3e8ff', color: '#6b21a8', fontWeight: 600, fontSize: 11 }} />
                        ) : (
                          <Typography variant="caption" color="text.secondary">Sin registros</Typography>
                        )}
                      </TableCell>

                      {/* 10. Observaciones con clic directo para agregar/editar y Tooltip */}
                      <TableCell>
                        {p.observations ? (
                          <Tooltip title="Haz clic para ver o editar observación completa" arrow placement="top">
                            <Typography
                              variant="body2"
                              onClick={() => handleOpenDetailModal(p)}
                              sx={{
                                color: '#334155',
                                maxWidth: 180,
                                cursor: 'pointer',
                                borderBottom: '1px dotted #2563eb',
                                '&:hover': { color: '#2563eb' },
                              }}
                              noWrap
                            >
                              {p.observations}
                            </Typography>
                          </Tooltip>
                        ) : (
                          <Button
                            size="small"
                            variant="text"
                            onClick={() => handleOpenDetailModal(p)}
                            sx={{ fontSize: 11, textTransform: 'none', py: 0, px: 0.5, color: '#d97706', fontWeight: 600 }}
                          >
                            + Agregar obs.
                          </Button>
                        )}
                      </TableCell>

                      {/* PASO 4: Acciones por Fila */}
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                          {isPendingValidation && (
                            <>
                              <Tooltip title="Aprobar participante">
                                <IconButton
                                  size="small"
                                  disabled={actionLoading}
                                  onClick={() => handleQuickStatusUpdate(p.participationId, 'APPROVED')}
                                  sx={{ color: '#16a34a' }}
                                >
                                  <CheckCircle fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Rechazar participante">
                                <IconButton
                                  size="small"
                                  disabled={actionLoading}
                                  onClick={() => handleQuickStatusUpdate(p.participationId, 'REJECTED')}
                                  sx={{ color: '#dc2626' }}
                                >
                                  <Cancel fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                          <Tooltip title="Agregar / Editar Observación de la ONG">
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

      {/* PASO 4: Dialog Modal para Ver Detalle y Editar Observaciones */}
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
                  <Typography variant="caption" color="text.secondary">Asistencia</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.attendance ?? 'Sin registros'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Participación</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedParticipant.participation ?? 'Sin registros'}</Typography>
                </Grid>
              </Grid>

              {/* Campo para Cargar / Editar Observaciones de la ONG */}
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

              {/* Historial Cronológico de Registros del Mentor */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a237e', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HistoryIcon fontSize="small" /> Historial de Asistencias y Registros del Mentor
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

      {/* Snackbar feedback */}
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

