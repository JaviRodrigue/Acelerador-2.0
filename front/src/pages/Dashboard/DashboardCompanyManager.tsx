import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip,
  Snackbar, Alert, Button,
} from '@mui/material';
import { CheckCircle, Cancel, Visibility } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import MetricCard from '../../components/MetricCard';
import { getMentors, updateMentorStatus } from '../../api/mentors.service';
import { getDashboardData } from '../../api/dashboard.service';
import { getApiError } from '../../api/auth.service';
import { useAuth } from '../../hooks/useAuth';
import type { EditionMentor } from '../../types/mentor';
import type { EditionDetail } from '../../types/edition';

const MENTOR_STATUS_CFG: Record<string, { label: string; bg: string; color: string }> = {
  REGISTERED:         { label: 'Registrado',       bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION: { label: 'Pend. validación', bg: '#FEF3C7', color: '#D97706' },
  APPROVED:           { label: 'Aprobado',         bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:           { label: 'Rechazado',        bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:           { label: 'Asignado',         bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:             { label: 'Activo',           bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:           { label: 'Finalizado',       bg: '#F1F5F9', color: '#475569' },
};

export default function DashboardCompanyManager() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const orgId = user?.organizationId ?? undefined;

  const [mentors, setMentors] = useState<EditionMentor[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success',
  });

  const loadData = async () => {
    try {
      setError('');
      const [mentorsData, dash] = await Promise.all([
        getMentors(undefined, orgId),
        getDashboardData(),
      ]);
      setMentors(mentorsData);
      setDetail(dash.currentEditionDetail);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [orgId]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await updateMentorStatus(id, 'APPROVED');
      setSnackbar({ open: true, message: 'Mentor aprobado correctamente', severity: 'success' });
      await loadData();
    } catch (err) {
      setSnackbar({ open: true, message: getApiError(err), severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id);
    try {
      await updateMentorStatus(id, 'REJECTED');
      setSnackbar({ open: true, message: 'Mentor rechazado', severity: 'success' });
      await loadData();
    } catch (err) {
      setSnackbar({ open: true, message: getApiError(err), severity: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  const activeMentors = mentors.filter(m => ['APPROVED', 'ASSIGNED', 'ACTIVE'].includes(m.status));
  const pendingMentors = mentors.filter(m => ['REGISTERED', 'PENDING_VALIDATION'].includes(m.status));

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Panel de Empresa</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Gestión de mentores y seguimiento de ediciones</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<Visibility />}
            onClick={() => navigate('/ediciones')}
            sx={{ textTransform: 'none', borderColor: '#1a237e', color: '#1a237e' }}
          >
            Ver Ediciones / Histórico
          </Button>
          <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 600 }}>
            {detail?.name ?? 'Edición actual'}
          </Typography>
        </Box>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="Mentores totales" value={mentors.length} footer="En tu empresa" />
        <MetricCard label="Mentores activos" value={activeMentors.length} footer="Aprobados / Asignados" />
        <MetricCard label="Pendientes por validar" value={pendingMentors.length} footer="Por validar" footerColor="#D97706" />
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>
          Mentores de tu empresa y validación
        </Typography>
        {mentors.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay mentores registrados aún.</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones de Validación</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {mentors.map((m) => {
                  const cfg = MENTOR_STATUS_CFG[m.status] ?? { label: m.status, bg: '#F1F5F9', color: '#475569' };
                  const isPending = m.status === 'REGISTERED' || m.status === 'PENDING_VALIDATION' || m.status === 'REJECTED';
                  return (
                    <TableRow key={m.id}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}
                      </TableCell>
                      <TableCell>{m.user?.email ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={cfg.label}
                          size="small"
                          sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600, fontSize: 11 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {isPending ? (
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                            <Tooltip title="Aprobar mentor">
                              <span>
                                <IconButton
                                  size="small"
                                  color="success"
                                  disabled={actionLoading === m.id}
                                  onClick={() => handleApprove(m.id)}
                                >
                                  <CheckCircle fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                            {m.status !== 'REJECTED' && (
                              <Tooltip title="Rechazar mentor">
                                <span>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    disabled={actionLoading === m.id}
                                    onClick={() => handleReject(m.id)}
                                  >
                                    <Cancel fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            )}
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.secondary">
                            Aprobado
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
