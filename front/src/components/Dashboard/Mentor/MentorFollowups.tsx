import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Chip, Avatar, Button, TextField, 
  FormControl, InputLabel, Select, MenuItem, Dialog, DialogTitle, 
  DialogContent, DialogActions, CircularProgress, Alert, Grid
} from '@mui/material';
import { RateReview as RateReviewIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { getFollowups, createFollowup } from '../../../api/followups.service';
import { updateParticipantMetrics } from '../../../api/participants.service';
import type { TeamMine } from '../../../types/team';
import type { Followup, CreateFollowupDto } from '../../../types/followup';

interface ParticipantTarget {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
}

export default function MentorFollowups({ team }: { team: TeamMine }) {
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modal State for Individual Observation & Metrics
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<ParticipantTarget | null>(null);
  const [attendance, setAttendance] = useState('90%');
  const [participation, setParticipation] = useState('Buena');
  const [observation, setObservation] = useState('');

  const fetchFollowups = async () => {
    setLoading(true);
    try {
      const data = await getFollowups(team.id);
      setFollowups(data);
    } catch (e) {
      console.error(e);
      setError('Error al cargar los seguimientos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowups();
  }, [team.id]);

  const handleOpenModal = (p: ParticipantTarget) => {
    setSelectedParticipant(p);
    setAttendance('90%');
    setParticipation('Buena');
    setObservation('');
    setModalOpen(true);
  };

  const handleSaveObservation = async () => {
    if (!selectedParticipant) return;
    setSubmitting(true);
    setError('');

    try {
      // Calculate cumulative average attendance
      const pFollowups = followups.filter(f => f.participantId === selectedParticipant.id);
      const parseVal = (str: string): number | null => {
        if (!str) return null;
        if (str.includes('%')) {
          const num = parseInt(str.replace('%', '').trim(), 10);
          return isNaN(num) ? null : num;
        }
        if (str.toLowerCase() === 'presente') return 100;
        if (str.toLowerCase() === 'ausente') return 0;
        return null;
      };

      const pastValues: number[] = [];
      pFollowups.forEach(f => {
        const match = f.content?.match(/Asistencia:\s*([\w%]+)/i);
        if (match && match[1]) {
          const v = parseVal(match[1]);
          if (v !== null) pastValues.push(v);
        }
      });

      const newVal = parseVal(attendance);
      if (newVal !== null) pastValues.push(newVal);

      const computedAvgAttendance = pastValues.length > 0
        ? `${Math.round(pastValues.reduce((a, b) => a + b, 0) / pastValues.length)}%`
        : attendance;

      // 1. Update EditionParticipant metrics (averaged attendance, latest participation, latest observations)
      await updateParticipantMetrics(selectedParticipant.id, {
        attendance: computedAvgAttendance,
        participation,
        observations: observation.trim() || undefined,
      });

      // 2. Create Followup history entry
      const dto: CreateFollowupDto = {
        teamId: team.id,
        content: observation.trim() ? `[Asistencia: ${attendance} | Participación: ${participation}] ${observation.trim()}` : `Asistencia registrada: ${attendance} - Participación: ${participation}`,
        category: 'OBSERVACION_GENERAL',
        isAlert: false,
        participantId: selectedParticipant.id
      };
      const newFollowup = await createFollowup(dto);
      setFollowups([newFollowup, ...followups]);

      setModalOpen(false);
      setSelectedParticipant(null);
    } catch (e) {
      console.error(e);
      setError('Error al guardar el seguimiento del participante.');
    } finally {
      setSubmitting(false);
    }
  };

  const participantFollowups = followups.filter(f => f.participantId);

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Asistencia y Seguimiento de Participantes</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', bgcolor: '#ffffff' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Carga de asistencia, nivel de participación y observaciones individuales por integrante del equipo.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {team.participants.map(p => {
                const pFollowups = participantFollowups.filter(f => f.participantId === p.id);

                return (
                  <Box key={p.id} sx={{ borderLeft: '4px solid #3b82f6', pl: 2, py: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar src={p.avatarUrl} sx={{ width: 36, height: 36, bgcolor: '#1e40af', fontSize: 14 }}>
                          {p.firstName?.[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                            {p.firstName} {p.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.email}
                          </Typography>
                        </Box>
                      </Box>

                      <Button 
                        size="small" 
                        variant="contained" 
                        startIcon={<RateReviewIcon fontSize="small" />}
                        disabled={submitting}
                        onClick={() => handleOpenModal(p)}
                        sx={{ bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' }, textTransform: 'none', fontWeight: 600 }}
                      >
                        Cargar Observación / Asistencia
                      </Button>
                    </Box>
                    
                    {pFollowups.length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1.5 }}>
                        {pFollowups.map(f => (
                          <Box key={f.id} sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 1.5, border: '1px solid #f1f5f9' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569' }}>
                                Por {f.authorName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(f.createdAt).toLocaleDateString()}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ color: '#334155' }}>{f.content}</Typography>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', fontStyle: 'italic' }}>
                        Sin observaciones individuales registradas aún.
                      </Typography>
                    )}
                  </Box>
                );
              })}
              {team.participants.length === 0 && (
                <Typography variant="body2" color="text.secondary">No hay participantes asignados a este equipo.</Typography>
              )}
            </Box>
          </Paper>
        </Box>
      )}

      {/* Modal: Cargar Observación y Métricas del Participante */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: '#1a237e' }}>
          Cargar Seguimiento — {selectedParticipant?.firstName} {selectedParticipant?.lastName}
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <Grid container spacing={2}>
              {/* Asistencia */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel id="attendance-label">Porcentaje / Asistencia</InputLabel>
                  <Select
                    labelId="attendance-label"
                    value={attendance}
                    label="Porcentaje / Asistencia"
                    onChange={(e) => setAttendance(e.target.value)}
                  >
                    <MenuItem value="100%">100% (Perfecta)</MenuItem>
                    <MenuItem value="95%">95% (Excelente)</MenuItem>
                    <MenuItem value="90%">90% (Muy buena)</MenuItem>
                    <MenuItem value="85%">85% (Buena)</MenuItem>
                    <MenuItem value="75%">75% (Regular)</MenuItem>
                    <MenuItem value="Presente">Presente</MenuItem>
                    <MenuItem value="Ausente">Ausente</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Nivel de Participación */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel id="participation-label">Nivel de Participación</InputLabel>
                  <Select
                    labelId="participation-label"
                    value={participation}
                    label="Nivel de Participación"
                    onChange={(e) => setParticipation(e.target.value)}
                  >
                    <MenuItem value="Excelente">Excelente</MenuItem>
                    <MenuItem value="Muy Activa">Muy Activa</MenuItem>
                    <MenuItem value="Buena">Buena</MenuItem>
                    <MenuItem value="Media">Media</MenuItem>
                    <MenuItem value="Baja">Baja</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Observaciones cualitativas */}
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Observaciones Cualitativas"
              placeholder="Escribe comentarios sobre el avance, actitud o compromisos del participante..."
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setModalOpen(false)} disabled={submitting} sx={{ textTransform: 'none' }}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSaveObservation} 
            disabled={submitting}
            sx={{ bgcolor: '#2563eb', '&:hover': { bgcolor: '#1d4ed8' }, textTransform: 'none', fontWeight: 600 }}
          >
            {submitting ? 'Guardando...' : 'Guardar Seguimiento'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

