import { useState } from 'react';
import { Box, Typography, Paper, Chip, Grid, Avatar, FormControl, InputLabel, Select, MenuItem, Button } from '@mui/material';
import type { TeamMine } from '../../../types/team';
import { updateTeam } from '../../../api/teams.service';
import MentorFollowups from './MentorFollowups';

const TEAM_STATUS_LABELS: Record<string, string> = {
  FORMING: 'En armado',
  ACTIVE: 'Activo',
  WITH_ALERTS: 'Con alertas',
  FINISHED: 'Finalizado'
};

const PROJECT_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible',
  ASSIGNED: 'Asignado',
  IN_DEVELOPMENT: 'En desarrollo',
  PRESENTED: 'Presentado',
  FINISHED: 'Finalizado',
};

export default function MentorTeamView({ team, onUpdate }: { team: TeamMine, onUpdate: () => void }) {
  const [status, setStatus] = useState(team.status);
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus as any);
    setUpdating(true);
    try {
      await updateTeam(team.id, { status: newStatus as any });
      onUpdate();
    } catch (e) {
      console.error(e);
      // Revert if error
      setStatus(team.status);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Información del Equipo</Typography>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={status}
                  label="Estado"
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={updating}
                  sx={{ 
                    bgcolor: 
                      status === 'ACTIVE' ? '#e8f5e9' : 
                      status === 'WITH_ALERTS' ? '#fff3e0' : 
                      status === 'FINISHED' ? '#eeeeee' : '#e3f2fd'
                  }}
                >
                  <MenuItem value="FORMING">En armado</MenuItem>
                  <MenuItem value="ACTIVE">Activo</MenuItem>
                  <MenuItem value="WITH_ALERTS">Con alertas</MenuItem>
                  <MenuItem value="FINISHED">Finalizado</MenuItem>
                </Select>
              </FormControl>
            </Box>
            
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Participantes</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              {team.participants.map(p => (
                <Chip 
                  key={p.id} 
                  avatar={<Avatar src={p.avatarUrl}>{p.firstName[0]}</Avatar>} 
                  label={`${p.firstName} ${p.lastName}`} 
                  variant="outlined" 
                />
              ))}
              {team.participants.length === 0 && <Typography variant="body2" color="text.secondary">No hay participantes asignados.</Typography>}
            </Box>

            <Typography variant="body2" sx={{ fontWeight: 600, color: '#455a64', mb: 1 }}>Otros Mentores</Typography>
            {team.mentors.length > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {team.mentors.map(m => (
                  <Chip 
                    key={m.id} 
                    avatar={<Avatar src={m.avatarUrl}>{m.firstName[0]}</Avatar>} 
                    label={`${m.firstName} ${m.lastName}`} 
                    color="primary" 
                    variant="outlined" 
                    size="small"
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">Solo tú estás asignado a este equipo.</Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a237e' }}>Proyecto Asignado</Typography>
              {team.project && (
                <Chip 
                  label={PROJECT_STATUS_LABELS[team.project.status] || team.project.status} 
                  color="info" 
                  size="small"
                />
              )}
            </Box>
            {team.project ? (
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#2c3e50' }}>{team.project.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Este es el proyecto que el equipo se ha comprometido a implementar. Asegúrate de guiar a los participantes a lo largo del desarrollo del mismo.
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">Aún no tienen un proyecto asignado.</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Módulo de Seguimiento */}
      <MentorFollowups team={team} />
    </Box>
  );
}
