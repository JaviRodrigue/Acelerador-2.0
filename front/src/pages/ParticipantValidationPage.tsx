import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Chip, Button, CircularProgress,
  Snackbar, Alert, IconButton,
} from '@mui/material';
import { Check, Close, ChevronLeft, ChevronRight } from '@mui/icons-material';
import type { ActiveParticipantResponse } from '../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../types/participant';
import { getActiveParticipants, updateParticipantStatus } from '../api/participants.service';
import { getApiError } from '../api/auth.service';

export default function ParticipantValidationPage() {
  const [participants, setParticipants] = useState<ActiveParticipantResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const LIMIT = 20;
  const [page, setPage] = useState(1);

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  const loadData = async () => {
    try {
      setError('');
      const data = await getActiveParticipants();
      setParticipants(data.filter(p => p.status === 'REGISTERED' || p.status === 'PENDING_VALIDATION'));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const total = participants.length;
  const totalPages = Math.ceil(total / LIMIT) || 1;

  const paginatedParticipants = useMemo(() => {
    return participants.slice((page - 1) * LIMIT, (page - 1) * LIMIT + LIMIT);
  }, [participants, page]);

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    setActionLoading(id);
    try {
      await updateParticipantStatus(id, status);
      setSnackbar({
        open: true,
        message: status === 'APPROVED' ? 'Participante aprobado' : 'Participante rechazado',
        severity: 'success',
      });
      setParticipants(prev =>
        prev.map(p =>
          p.participationId === id
            ? { ...p, status, statusLabel: PARTICIPANT_STATUS_LABELS[status] }
            : p,
        ),
      );
    } catch (err) {
      setSnackbar({ open: true, message: getApiError(err), severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100%', p: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#0F172A' }}>
          Validar participantes
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Revisa y aprueba o rechaza los participantes registrados en tu ONG
        </Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {participants.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', border: '1px solid #E2E8F0' }}>
          <Typography color="text.secondary">
            No hay participantes pendientes de validación
          </Typography>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined" sx={{ border: '1px solid #E2E8F0' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #E2E8F0', py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Nombre</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Edición</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedParticipants.map(p => {
                  const colors = PARTICIPANT_STATUS_COLORS[p.status] ?? { bg: '#F1F5F9', color: '#475569' };
                  const isPending = p.status === 'REGISTERED' || p.status === 'PENDING_VALIDATION';
                  return (
                    <TableRow
                      key={p.participationId}
                      sx={{ '& td': { borderBottom: '1px solid #E2E8F0', py: 2 } }}
                    >
                      <TableCell sx={{ fontWeight: 500, color: '#0F172A', fontSize: 13 }}>
                        {p.firstName} {p.lastName}
                      </TableCell>
                      <TableCell sx={{ color: '#64748B', fontSize: 13 }}>{p.email}</TableCell>
                      <TableCell sx={{ color: '#64748B', fontSize: 13 }}>
                        {p.editionName ?? '—'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={p.statusLabel}
                          size="small"
                          sx={{
                            bgcolor: colors.bg,
                            color: colors.color,
                            fontWeight: 600,
                            fontSize: 11,
                            borderRadius: 3,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {isPending ? (
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<Check />}
                              disabled={actionLoading === p.participationId}
                              onClick={() => handleAction(p.participationId, 'APPROVED')}
                              sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12 }}
                            >
                              Aprobar
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="error"
                              startIcon={<Close />}
                              disabled={actionLoading === p.participationId}
                              onClick={() => handleAction(p.participationId, 'REJECTED')}
                              sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12 }}
                            >
                              Rechazar
                            </Button>
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            {p.status === 'APPROVED' ? 'Aprobado' : p.status === 'REJECTED' ? 'Rechazado' : '—'}
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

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
        </>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
