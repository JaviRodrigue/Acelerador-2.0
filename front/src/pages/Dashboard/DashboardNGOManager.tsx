import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, CircularProgress, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import MetricCard from '../../components/MetricCard';
import { getActiveParticipants } from '../../api/participants.service';
import { getDashboardData } from '../../api/dashboard.service';
import { getApiError } from '../../api/auth.service';
import type { ActiveParticipantResponse } from '../../types/participant';
import { PARTICIPANT_STATUS_LABELS, PARTICIPANT_STATUS_COLORS } from '../../types/participant';
import type { EditionDetail } from '../../types/edition';

export default function DashboardNGOManager() {
  const [participants, setParticipants] = useState<ActiveParticipantResponse[]>([]);
  const [detail, setDetail] = useState<EditionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getActiveParticipants(),
      getDashboardData(),
    ])
      .then(([parts, dash]) => {
        setParticipants(parts);
        setDetail(dash.currentEditionDetail);
      })
      .catch((e) => setError(getApiError(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  }

  const approved = participants.filter(p => p.status === 'APPROVED');
  const pending = participants.filter(p => p.status === 'REGISTERED');
  const rejected = participants.filter(p => p.status === 'REJECTED');

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f0f4f8', p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>Panel de ONG</Typography>
          <Typography variant="body1" sx={{ color: '#78909c' }}>Gestión de participantes de tu organización</Typography>
        </Box>
        <Typography variant="h6" sx={{ color: '#1a237e', fontWeight: 600 }}>
          {detail?.name ?? 'Edición actual'}
        </Typography>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'nowrap', mb: 3 }}>
        <MetricCard label="Participantes totales" value={participants.length} footer="En tu ONG" />
        <MetricCard label="Aprobados" value={approved.length} footer="Validados" />
        <MetricCard label="Pendientes" value={pending.length} footer="Por validar" footerColor="#D97706" />
        <MetricCard label="Rechazados" value={rejected.length} footer="No aprobados" footerColor="#DC2626" />
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, borderColor: '#e0e0e0', mb: 3 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 2 }}>
          Participantes de tu ONG
        </Typography>
        {participants.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay participantes registrados aún.</Typography>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Edición</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {participants.map((p) => {
                  const colors = PARTICIPANT_STATUS_COLORS[p.status] ?? { bg: '#F1F5F9', color: '#475569' };
                  return (
                    <TableRow key={p.participationId}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {p.firstName} {p.lastName}
                      </TableCell>
                      <TableCell>{p.email}</TableCell>
                      <TableCell>{p.editionName ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={PARTICIPANT_STATUS_LABELS[p.status] ?? p.status}
                          size="small"
                          sx={{ bgcolor: colors.bg, color: colors.color, fontWeight: 600, fontSize: 11 }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {!detail && !error && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
          <Typography color="text.secondary">No hay una edición activa en este momento</Typography>
        </Paper>
      )}
    </Box>
  );
}
