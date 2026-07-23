import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, Stack, TextField, Button, CircularProgress, MenuItem } from '@mui/material';
import { addObservation } from '../../api/followups.service';
import { Team } from '../../types/team';
import { AxiosError } from 'axios';
import { getApiError } from '../../api/auth.service';

interface ObservationFormProps {
  teams: Team[];
  onNewObservation: () => void;
}

const ObservationForm: React.FC<ObservationFormProps> = ({ teams, onNewObservation }) => {
  const [teamId, setTeamId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId || !message) {
      setError('Por favor, seleccione un equipo y escriba un mensaje.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await addObservation(teamId, message);
      setMessage('');
      setTeamId('');
      onNewObservation();
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 403) {
        setError('No tienes permisos para agregar observaciones. Verifica tu sesión o roles.');
      } else {
        setError(getApiError(err)); // Use the generic error handler from auth.service
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Nueva observación
        </Typography>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            {/* TODO: Replace with a real select component */}
            <TextField
              select
              label="Seleccionar equipo"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
            >
              <MenuItem value="">
                <em>Ninguno</em>
              </MenuItem>
              {teams.map(team => (
                <MenuItem key={team.id} value={team.id}>
                  {team.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              multiline
              rows={4}
              label="Observación"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            {error && <Typography color="error">{error}</Typography>}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" color="primary" disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Guardar'}
              </Button>
            </Box>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
};

export default ObservationForm;
