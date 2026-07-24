import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip } from '@mui/material';
import type { TeamProgress } from '../../api/dashboard.service';

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'warning' | 'success'> = {
  PLANNED: 'default', OPEN: 'info', ACTIVE: 'primary', CLOSING: 'warning', FINISHED: 'success', ARCHIVED: 'default',
};

export function TeamProgressTable({ teams }: { teams: TeamProgress[] }) {
  if (teams.length === 0) return null;

  return (
    <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1.5 }}>Progreso de equipos</Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Equipo</TableCell>
              <TableCell>Proyecto</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="center">Participantes</TableCell>
              <TableCell align="center">Seguimientos</TableCell>
              <TableCell align="center">Alertas</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {teams.map((t) => (
              <TableRow key={t.teamId}>
                <TableCell sx={{ fontWeight: 600 }}>{t.teamName}</TableCell>
                <TableCell>{t.projectTitle ?? '—'}</TableCell>
                <TableCell><Chip label={t.teamStatus} size="small" color={STATUS_COLORS[t.teamStatus] ?? 'default'} /></TableCell>
                <TableCell align="center">{t.totalParticipants}</TableCell>
                <TableCell align="center">{t.totalFollowups}</TableCell>
                <TableCell align="center">{t.hasAlerts ? <Chip label="⚠" size="small" color="warning" /> : '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
