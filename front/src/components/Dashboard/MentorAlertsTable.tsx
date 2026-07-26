import { Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { MentorAlert } from '../../api/dashboard.service';

export function MentorAlertsTable({ alerts }: { alerts: MentorAlert[] }) {
  const navigate = useNavigate();
  if (alerts.length === 0) return null;

  return (
    <Paper variant="outlined" sx={{ mb: 3, p: 2.5, borderRadius: 2, borderColor: '#e0e0e0' }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a237e', mb: 1.5 }}>Alertas de mentores</Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Equipo</TableCell>
              <TableCell>Autor</TableCell>
              <TableCell>Contenido</TableCell>
              <TableCell>Categoría</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {alerts.map((a) => (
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
