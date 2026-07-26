import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  TextField,
  Button,
  CircularProgress,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Alert,
} from '@mui/material';
import { createFollowup } from '../../api/followups.service';
import {
  FOLLOWUP_CATEGORIES,
  FOLLOWUP_CATEGORY_LABELS,
  FollowupCategory,
} from '../../types/followup';
import { getApiError } from '../../api/auth.service';

interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface TeamForForm {
  id: string;
  name: string;
  participants: TeamMember[];
}

interface FollowupFormProps {
  teams: TeamForForm[];
  onSuccess?: () => void;
  preselectedTeamId?: string;
}

const FollowupForm: React.FC<FollowupFormProps> = ({
  teams,
  onSuccess,
  preselectedTeamId,
}) => {
  const [teamId, setTeamId] = useState(preselectedTeamId ?? '');
  const [participantId, setParticipantId] = useState('');
  const [targetMode, setTargetMode] = useState<'team' | 'participant'>('team');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FollowupCategory>(
    FOLLOWUP_CATEGORIES.OBSERVACION_GENERAL,
  );
  const [isAlert, setIsAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (preselectedTeamId) {
      setTeamId(preselectedTeamId);
    }
  }, [preselectedTeamId]);

  const selectedTeam = teams.find((t) => t.id === teamId);
  const participants = selectedTeam?.participants ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId || !title.trim() || !content.trim()) {
      setError('Seleccioná un equipo, escribí un título y una observación.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await createFollowup({
        teamId,
        title: title.trim(),
        content: content.trim(),
        category,
        isAlert,
        participantId: targetMode === 'participant' ? participantId : undefined,
      });
      setTitle('');
      setContent('');
      setParticipantId('');
      setIsAlert(false);
      setCategory(FOLLOWUP_CATEGORIES.OBSERVACION_GENERAL);
      setSuccess(true);
      onSuccess?.();
    } catch (err) {
      setError(getApiError(err));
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
            <TextField
              select
              label="Seleccionar equipo"
              value={teamId}
              onChange={(e) => {
                setTeamId(e.target.value);
                setParticipantId('');
              }}
              size="small"
            >
              <MenuItem value="">
                <em>Ninguno</em>
              </MenuItem>
              {teams.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.name}
                </MenuItem>
              ))}
            </TextField>

            {teamId && participants.length > 0 && (
              <Box>
                <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                  <Button
                    size="small"
                    variant={targetMode === 'team' ? 'contained' : 'outlined'}
                    onClick={() => setTargetMode('team')}
                  >
                    Equipo completo
                  </Button>
                  <Button
                    size="small"
                    variant={targetMode === 'participant' ? 'contained' : 'outlined'}
                    onClick={() => setTargetMode('participant')}
                  >
                    Integrante específico
                  </Button>
                </Stack>
                {targetMode === 'participant' && (
                  <TextField
                    select
                    label="Seleccionar integrante"
                    value={participantId}
                    onChange={(e) => setParticipantId(e.target.value)}
                    size="small"
                    fullWidth
                  >
                    <MenuItem value="">
                      <em>Ninguno</em>
                    </MenuItem>
                    {participants.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Box>
            )}

            <TextField
              select
              label="Categoría"
              value={category}
              onChange={(e) => setCategory(e.target.value as FollowupCategory)}
              size="small"
            >
              {Object.entries(FOLLOWUP_CATEGORY_LABELS).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              size="small"
              required
            />

            <TextField
              multiline
              rows={3}
              label="Observación"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              size="small"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={isAlert}
                  onChange={(e) => setIsAlert(e.target.checked)}
                  color="warning"
                />
              }
              label="Marcar como alerta crítica"
            />

            {error && (
              <Alert severity="error" sx={{ py: 0 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ py: 0 }}>
                Observación registrada correctamente.
              </Alert>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Guardar'}
              </Button>
            </Box>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
};

export default FollowupForm;
