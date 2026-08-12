import { useState } from 'react';
import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Box,
  ButtonGroup,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Tooltip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { MentorAlert } from '../../api/dashboard.service';
import { updateFollowupStatus } from '../../api/followups.service';
import {
  FOLLOWUP_STATUS_LABELS,
  FOLLOWUP_STATUS_COLORS,
  FollowupStatus,
} from '../../types/followup';
import { getApiError } from '../../api/auth.service';

type Filter = '' | FollowupStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: '', label: 'Todas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'IN_REVIEW', label: 'En revisión' },
  { value: 'RESOLVED', label: 'Resueltas' },
];

interface MentorAlertsTableProps {
  alerts: MentorAlert[];
  onRefresh?: () => void;
}

export function MentorAlertsTable({ alerts, onRefresh }: MentorAlertsTableProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('');
  const [resolveTarget, setResolveTarget] = useState<{ alert: MentorAlert; status: FollowupStatus } | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (alerts.length === 0) return null;

  const filtered = filter ? alerts.filter((a) => a.status === filter) : alerts;

  const runAction = async (alert: MentorAlert, status: FollowupStatus, withComment = false) => {
    setError(null);
    try {
      await updateFollowupStatus(alert.followupId, {
        status,
        comment: withComment ? comment.trim() : undefined,
      });
      setComment('');
      setResolveTarget(null);
      onRefresh?.();
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const directAction = async (alert: MentorAlert, status: FollowupStatus) => {
    setError(null);
    try {
      await updateFollowupStatus(alert.followupId, { status });
      onRefresh?.();
    } catch (e) {
      setError(getApiError(e));
    }
  };

  return (
    <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e' }}>Alertas de mentores</Typography>
        <ButtonGroup size="small" aria-label="filtro de alertas">
          {FILTERS.map((f) => (
            <Button
              key={f.value}
              variant={filter === f.value ? 'contained' : 'outlined'}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </Button>
          ))}
        </ButtonGroup>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2, py: 0 }}>{error}</Alert>}

      {filtered.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
          No hay alertas en este estado.
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Equipo</TableCell>
                <TableCell>Autor</TableCell>
                <TableCell>Contenido</TableCell>
                <TableCell>Categoría</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.followupId}>
                  <TableCell sx={{ fontWeight: 600 }}>{a.teamName}</TableCell>
                  <TableCell>{a.authorName}</TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate(`/seguimiento?highlight=${a.followupId}`)}
                    >
                      Ver
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Chip label={a.category} size="small" color="warning" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={FOLLOWUP_STATUS_LABELS[a.status as FollowupStatus] ?? a.status}
                      size="small"
                      color={FOLLOWUP_STATUS_COLORS[a.status as FollowupStatus] ?? 'default'}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                      {a.status === 'PENDING' && (
                        <>
                          <Tooltip title="Marcar en revisión">
                            <Button
                              size="small"
                              color="info"
                              onClick={() => directAction(a, 'IN_REVIEW')}
                            >
                              En revisión
                            </Button>
                          </Tooltip>
                          <Button
                            size="small"
                            color="success"
                            onClick={() => { setComment(''); setResolveTarget({ alert: a, status: 'RESOLVED' }); }}
                          >
                            Resolver
                          </Button>
                        </>
                      )}
                      {a.status === 'IN_REVIEW' && (
                        <>
                          <Tooltip title="Reabrir alerta">
                            <Button
                              size="small"
                              onClick={() => directAction(a, 'PENDING')}
                            >
                              Reabrir
                            </Button>
                          </Tooltip>
                          <Button
                            size="small"
                            color="success"
                            onClick={() => { setComment(''); setResolveTarget({ alert: a, status: 'RESOLVED' }); }}
                          >
                            Resolver
                          </Button>
                        </>
                      )}
                      {a.status === 'RESOLVED' && (
                        <Tooltip title="Reabrir alerta">
                          <Button
                            size="small"
                            onClick={() => directAction(a, 'PENDING')}
                          >
                            Reabrir
                          </Button>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {(filter === 'RESOLVED' || filter === '') && alerts.some((a) => a.status === 'RESOLVED') && (
        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {filtered.filter((a) => a.status === 'RESOLVED').map((a) => (
            <Typography key={`res-${a.followupId}`} variant="caption" color="text.secondary">
              <strong>{a.teamName}</strong> resuelta por {a.resolvedByName ?? '—'}
              {a.resolutionComment ? `: ${a.resolutionComment}` : ' (sin comentario)'}
            </Typography>
          ))}
        </Box>
      )}

      <Dialog
        open={!!resolveTarget}
        onClose={() => setResolveTarget(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Resolver alerta</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Vas a marcar como <strong>Resuelta</strong> la alerta de{' '}
            <strong>{resolveTarget?.alert.teamName ?? ''}</strong> (
            {resolveTarget?.alert.title ?? 'sin título'}).
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Comentario de resolución (opcional)"
            type="text"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResolveTarget(null)}>Cancelar</Button>
          <Button
            variant="contained"
            color="success"
            disabled={submitting}
            onClick={() => resolveTarget && runAction(resolveTarget.alert, resolveTarget.status, true)}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}