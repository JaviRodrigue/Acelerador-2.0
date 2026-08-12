import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Chip, Button, IconButton, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, TextField } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import type { MilestoneSummary } from '../../types/edition';
import type { TeamMilestone } from '../../types/team_milestone';
import { deliverTeamMilestone } from '../../api/team-milestone.service';
import { getFollowups } from '../../api/followups.service';
import type { Followup } from '../../types/followup';
import { getApiError } from '../../api/auth.service';

function upcomingMilestones(ms: MilestoneSummary[]): MilestoneSummary[] {
  return [...ms].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

const TEAM_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  DELIVERED: 'Entregado',
  APPROVED: 'Aprobado',
  OBSERVED: 'Con Observaciones',
};

const TEAM_STATUS_COLORS: Record<string, "default" | "primary" | "info" | "warning" | "success" | "error"> = {
  PENDING: 'default',
  DELIVERED: 'primary',
  APPROVED: 'success',
  OBSERVED: 'warning',
};

export function MilestonesSection({ 
  milestones, 
  teamMilestones = [], 
  teamId, 
  onMilestoneDelivered 
}: { 
  milestones: MilestoneSummary[], 
  teamMilestones?: TeamMilestone[],
  teamId?: string,
  onMilestoneDelivered?: (ms: TeamMilestone) => void
}) {
  const upcoming = upcomingMilestones(milestones);
  const navigate = useNavigate();
  const [deliverModalOpen, setDeliverModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneSummary | null>(null);
  const [deliveryLink, setDeliveryLink] = useState('');
  const [deliveryComment, setDeliveryComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [teamFollowups, setTeamFollowups] = useState<Followup[]>([]);

  useEffect(() => {
    if (!teamId) return;
    getFollowups(teamId)
      .then(setTeamFollowups)
      .catch(() => setTeamFollowups([]));
  }, [teamId]);

  const observationFor = (milestoneId: string): Followup | undefined => {
    const candidates = teamFollowups
      .filter((f) => f.isAlert && f.milestoneId === milestoneId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return candidates[0];
  };

  const handleViewObservation = (milestoneId: string) => {
    const obs = observationFor(milestoneId);
    navigate(obs ? `/seguimiento?highlight=${obs.id}` : '/seguimiento');
  };

  const handleOpenDeliver = (m: MilestoneSummary) => {
    setSelectedMilestone(m);
    setDeliveryLink('');
    setDeliveryComment('');
    setDeliverModalOpen(true);
  };

  const handleDeliver = async () => {
    if (!teamId || !selectedMilestone) return;
    setSubmitting(true);
    try {
      const res = await deliverTeamMilestone(teamId, selectedMilestone.id, { deliveryLink, comment: deliveryComment });
      if (onMilestoneDelivered) {
        onMilestoneDelivered(res);
      }
      setDeliverModalOpen(false);
    } catch (e) {
      alert(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (!upcoming.length) return <Typography variant="body2" color="text.secondary">No hay hitos en la edición</Typography>;

  return (
    <>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Nombre</TableCell>
              <TableCell>Fecha límite</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Acción</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {upcoming.map((m) => {
              const tm = teamMilestones.find(tm => tm.milestoneId === m.id);
              const tmStatus = tm?.status || 'PENDING';
              const canDeliver = (tmStatus === 'PENDING' || tmStatus === 'OBSERVED') && !!teamId;

              return (
                <TableRow key={m.id}>
                  <TableCell sx={{ fontWeight: 500 }}>{m.name}</TableCell>
                  <TableCell>{new Date(m.date).toLocaleDateString('es-AR')}</TableCell>
                  <TableCell>
                    <Chip
                      label={TEAM_STATUS_LABELS[tmStatus]}
                      size="small"
                      color={TEAM_STATUS_COLORS[tmStatus]}
                    />
                    {tmStatus === 'OBSERVED' && tm?.reviewComment && (
                      <Tooltip title="Ver observación">
                        <IconButton
                          size="small"
                          color="primary"
                          sx={{ mt: 0.5, ml: -0.5 }}
                          onClick={() => handleViewObservation(m.id)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell>
                    {canDeliver && (
                      <Button size="small" variant="contained" onClick={() => handleOpenDeliver(m)}>
                        {tmStatus === 'OBSERVED' ? 'Re-entregar' : 'Entregar'}
                      </Button>
                    )}
                    {tm && tm.deliveryLink && (
                      <Button size="small" component="a" href={tm.deliveryLink} target="_blank">Ver Entrega</Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={deliverModalOpen} onClose={() => setDeliverModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Entregar {selectedMilestone?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Pegá el link a tu entregable (GitHub, Figma, Google Drive, etc.). Una vez que entregues, se marcará como entregado para todo el equipo.</Typography>
          <TextField
            autoFocus
            margin="dense"
            label="URL del Entregable"
            type="url"
            fullWidth
            variant="outlined"
            value={deliveryLink}
            onChange={(e) => setDeliveryLink(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Comentarios opcionales"
            type="text"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={deliveryComment}
            onChange={(e) => setDeliveryComment(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeliverModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleDeliver} variant="contained" disabled={!deliveryLink || submitting}>Entregar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
