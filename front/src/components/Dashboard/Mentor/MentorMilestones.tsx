import { useState, useEffect } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Chip, Button, IconButton, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Tooltip, Box } from '@mui/material';
import { Check, Close } from '@mui/icons-material';
import type { MilestoneSummary } from '../../../types/edition';
import type { TeamMilestone, TeamMilestoneStatus } from '../../../types/team_milestone';
import { getTeamMilestones, updateTeamMilestoneStatus } from '../../../api/team-milestone.service';
import { MilestoneBar } from '../MilestoneBar';
import { getApiError } from '../../../api/auth.service';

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

export default function MentorMilestones({ teamId, milestones }: { teamId: string, milestones: MilestoneSummary[] }) {
  const [teamMilestones, setTeamMilestones] = useState<TeamMilestone[]>([]);
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [selectedMs, setSelectedMs] = useState<{ id: string, name: string } | null>(null);
  const [evalStatus, setEvalStatus] = useState<TeamMilestoneStatus>('APPROVED');
  const [evalComment, setEvalComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getTeamMilestones(teamId).then(setTeamMilestones).catch(console.error);
  }, [teamId]);

  const handleOpenEval = (milestoneId: string, name: string, status: TeamMilestoneStatus) => {
    setSelectedMs({ id: milestoneId, name });
    setEvalStatus(status);
    setEvalComment('');
    setEvalModalOpen(true);
  };

  const handleEval = async () => {
    if (!selectedMs) return;
    setSubmitting(true);
    try {
      const res = await updateTeamMilestoneStatus(teamId, selectedMs.id, { status: evalStatus, comment: evalComment });
      setTeamMilestones(prev => {
        const existing = prev.find(m => m.milestoneId === res.milestoneId);
        if (existing) {
          return prev.map(m => m.milestoneId === res.milestoneId ? res : m);
        }
        return [...prev, res];
      });
      setEvalModalOpen(false);
    } catch (e) {
      alert(getApiError(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (!milestones.length) return null;

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <MilestoneBar milestones={milestones} teamMilestones={teamMilestones} />
      </Box>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Hito</TableCell>
              <TableCell>Fecha</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Entregable</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {milestones.map((m) => {
              const tm = teamMilestones.find(tm => tm.milestoneId === m.id);
              const tmStatus = tm?.status || 'PENDING';
              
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
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', mt: 0.5, color: 'text.secondary', whiteSpace: 'pre-wrap' }}
                      >
                        Feedback: {tm.reviewComment}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {tm?.deliveryLink ? (
                      <Button size="small" component="a" href={tm.deliveryLink} target="_blank">Ver Entrega</Button>
                    ) : (
                      <Typography variant="caption" color="text.secondary">-</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {(tmStatus === 'DELIVERED' || tmStatus === 'OBSERVED') && (
                      <>
                        <Tooltip title="Aprobar">
                          <IconButton size="small" color="success" onClick={() => handleOpenEval(m.id, m.name, 'APPROVED')}>
                            <Check fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Observar / Rehacer">
                          <IconButton size="small" color="warning" onClick={() => handleOpenEval(m.id, m.name, 'OBSERVED')}>
                            <Close fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {tmStatus === 'APPROVED' && (
                      <Tooltip title="Revocar Aprobación">
                        <IconButton size="small" color="error" onClick={() => handleOpenEval(m.id, m.name, 'DELIVERED')}>
                          <Close fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={evalModalOpen} onClose={() => setEvalModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Evaluar {selectedMs?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Vas a marcar este entregable como <strong>{TEAM_STATUS_LABELS[evalStatus]}</strong>.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Devolución (comentario para el equipo)"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={evalComment}
            onChange={(e) => setEvalComment(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEvalModalOpen(false)}>Cancelar</Button>
          <Button onClick={handleEval} variant="contained" color={evalStatus === 'APPROVED' ? 'success' : 'warning'} disabled={submitting}>Confirmar Evaluación</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
