import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography,
  Box, Alert, Divider,
} from '@mui/material';
import { ArrowForward, WarningAmber } from '@mui/icons-material';
import type { EditionStatus } from '../../types/edition';
import { PHASES_CONFIG } from './PhaseStepperHeader';

interface PhaseTransitionDialogProps {
  open: boolean;
  currentStatus: EditionStatus;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  submitting: boolean;
}

export default function PhaseTransitionDialog({
  open,
  currentStatus,
  onClose,
  onConfirm,
  submitting,
}: PhaseTransitionDialogProps) {
  const currentPhase = PHASES_CONFIG[currentStatus];
  const nextStatus = currentPhase?.nextStatus;
  const nextPhase = nextStatus ? PHASES_CONFIG[nextStatus] : null;

  if (!nextPhase) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
        <WarningAmber color="warning" />
        Avanzar a Fase: {nextPhase.label}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Typography variant="body1">
            Estás por cambiar el estado de la edición de <strong>{currentPhase.label}</strong> a <strong>{nextPhase.label}</strong>.
          </Typography>

          <Alert severity="info" sx={{ mt: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              ¿Qué sucederá en la fase de {nextPhase.label}?
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {nextPhase.description}
            </Typography>
          </Alert>

          {currentStatus === 'PLANNED' && (
            <Alert severity="warning">
              <strong>Atención:</strong> Al pasar a Convocatoria, los datos generales de la edición (nombre, descripción y fechas) quedarán <strong>estrictamente congelados</strong> y se abrirá el registro/validación de participantes y mentores.
            </Alert>
          )}

          {currentStatus === 'OPEN' && (
            <Alert severity="warning">
              <strong>Atención:</strong> Al cerrar la convocatoria y pasar al Armado de Equipos, se habilitará la creación de equipos y la asignación de participantes aprobados, mentores y proyectos.
            </Alert>
          )}

          {currentStatus === 'TEAM_FORMING' && (
            <Alert severity="warning">
              <strong>Atención:</strong> Al pasar a Ejecución, se habilitará la asignación de proyectos a los equipos y el seguimiento del desarrollo. Los equipos quedarán definidos.
            </Alert>
          )}

          {currentStatus === 'EXECUTION' && (
            <Alert severity="warning">
              <strong>Atención:</strong> Al pasar a la fase de Evaluación y Cierre, se abrirá la vista para Jurados y Veedores externos. La asignación de equipos y proyectos se dará por completada.
            </Alert>
          )}

          {currentStatus === 'CLOSING' && (
            <Alert severity="info">
              Al finalizar la edición, se consolidarán los resultados y se habilitará la emisión de diplomas y la visibilidad para empresas externas.
            </Alert>
          )}

          {currentStatus === 'FINISHED' && (
            <Alert severity="info">
              Al archivar la edición, toda la información pasará a ser un registro histórico de solo lectura.
            </Alert>
          )}

          <Divider sx={{ my: 1 }} />

          <Typography variant="caption" color="text.secondary">
            Asegúrate de haber guardado todos los cambios necesarios antes de continuar.
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={submitting}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          endIcon={<ArrowForward />}
          onClick={onConfirm}
          disabled={submitting}
          sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
        >
          {submitting ? 'Avanzando de fase...' : 'Confirmar y avanzar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
