import React from 'react';
import { Chip, useTheme } from '@mui/material';

type Status = 'Activo' | 'Pausado' | 'Rechazada' | 'Planificación' | 'Finalizada' | 'Ejecución' | 'Inactivo';

interface StatusChipProps {
  status?: Status;
  active?: boolean;
}

/**
 * Determina el estado final basado en las props.
 * Prioridad: `active` (booleano) > `status` (string) > default 'Inactivo'
 */
function resolveStatus(status?: Status, active?: boolean): Status {
  // Si se provee `active`, tiene prioridad (es más explícito)
  if (typeof active !== 'undefined') {
    return active ? 'Activo' : 'Inactivo';
  }
  // Si se provee `status`, usarlo directamente
  if (status) {
    return status;
  }
  // Default
  return 'Inactivo';
}

const StatusChip: React.FC<StatusChipProps> = ({ status, active }) => {
  const theme = useTheme();
  
  const finalStatus = resolveStatus(status, active);
  
  // Mapeo directo del estado a los colores del tema
  const statusKey = finalStatus.toLowerCase() as keyof typeof theme.palette.status;
  const statusStyle = theme.palette.status[statusKey] || theme.palette.status.planificación;

  return (
    <Chip
      label={finalStatus}
      sx={{
        backgroundColor: statusStyle.background,
        color: statusStyle.text,
        fontWeight: 'bold',
        borderRadius: '16px',
      }}
    />
  );
};

export default StatusChip;
