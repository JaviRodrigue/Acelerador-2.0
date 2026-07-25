import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Chip } from '@mui/material';
import type { MilestoneSummary } from '../../types/edition';

function upcomingMilestones(ms: MilestoneSummary[]): MilestoneSummary[] {
  return [...ms.filter((m) => m.status !== 'COMPLETED')].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function MilestonesSection({ milestones }: { milestones: MilestoneSummary[] }) {
  const upcoming = upcomingMilestones(milestones);
  if (!upcoming.length) return <Typography variant="body2" color="text.secondary">No hay hitos pendientes</Typography>;
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Nombre</TableCell>
            <TableCell>Fecha</TableCell>
            <TableCell>Tipo</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {upcoming.map((m) => (
            <TableRow key={m.id}>
              <TableCell sx={{ fontWeight: 500 }}>{m.name}</TableCell>
              <TableCell>{new Date(m.date).toLocaleDateString('es-AR')}</TableCell>
              <TableCell><Chip label={m.typeLabel} size="small" variant="outlined" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
