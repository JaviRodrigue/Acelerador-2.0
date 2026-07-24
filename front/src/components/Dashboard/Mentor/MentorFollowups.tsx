import { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Chip, Avatar, Button, TextField, 
  FormControl, InputLabel, Select, MenuItem, Dialog, DialogTitle, 
  DialogContent, DialogActions, CircularProgress, Alert
} from '@mui/material';
import { getFollowups, createFollowup } from '../../../api/followups.service';
import type { TeamMine, MemberResponse } from '../../../types/team';
import type { Followup, CreateFollowupDto } from '../../../types/followup';
import { FOLLOWUP_CATEGORY_LABELS, FOLLOWUP_CATEGORY_COLORS } from '../../../types/followup';

export default function MentorFollowups({ team }: { team: TeamMine }) {
  const [followups, setFollowups] = useState<Followup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleRegisterAttendance = async (pId: string) => {
    setSubmitting(true);
    try {
      const dto: CreateFollowupDto = {
        teamId: team.id,
        content: 'Asistencia registrada',
        category: 'OBSERVACION_GENERAL',
        isAlert: false,
        participantId: pId
      };
      const newFollowup = await createFollowup(dto);
      setFollowups([newFollowup, ...followups]);
    } catch (e) {
      console.error(e);
      setError('Error al guardar la asistencia.');
    } finally {
      setSubmitting(false);
    }
  };

  const participantFollowups = followups.filter(f => f.participantId);

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Asistencia y Participación</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Registros y observaciones individuales de los participantes.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {team.participants.map(p => {
                const pFollowups = participantFollowups.filter(f => f.participantId === p.id);
                const today = new Date().toLocaleDateString();
                const hasAttendanceToday = pFollowups.some(f => new Date(f.createdAt).toLocaleDateString() === today);

                return (
                  <Box key={p.id} sx={{ borderLeft: '3px solid #e0e0e0', pl: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={p.avatarUrl} sx={{ width: 32, height: 32 }}>{p.firstName[0]}</Avatar>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{p.firstName} {p.lastName}</Typography>
                      </Box>
                      <Button 
                        size="small" 
                        variant={hasAttendanceToday ? "outlined" : "contained"} 
                        disabled={submitting || hasAttendanceToday}
                        onClick={() => handleRegisterAttendance(p.id)}
                      >
                        {hasAttendanceToday ? 'Asistencia registrada' : 'Registrar Asistencia'}
                      </Button>
                    </Box>
                    
                    {pFollowups.length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
                        {pFollowups.map(f => (
                          <Box key={f.id} sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, color: '#546e7a' }}>Por {f.authorName}</Typography>
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Typography variant="caption" color="text.secondary">
                                  {new Date(f.createdAt).toLocaleDateString()}
                                </Typography>
                              </Box>
                            </Box>
                            <Typography variant="body2" sx={{ color: '#374151' }}>{f.content}</Typography>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                        Sin registros individuales aún.
                      </Typography>
                    )}
                  </Box>
                );
              })}
              {team.participants.length === 0 && <Typography variant="body2" color="text.secondary">No hay participantes en este equipo.</Typography>}
            </Box>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
