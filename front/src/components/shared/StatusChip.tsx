import React from 'react';
import { Chip, useTheme } from '@mui/material';

type Status = 'Activo' | 'Pausado' | 'Rechazada' | 'Planificación' | 'Finalizada' | 'Ejecución' | 'Inactivo';

interface StatusChipProps {
  status?: Status;
  active?: boolean;
}

const StatusChip: React.FC<StatusChipProps> = ({ status, active }) => {
  const theme = useTheme();
  
  let finalStatus: Status = status || 'Inactivo';
  if (typeof active !== 'undefined') {
    finalStatus = active ? 'Activo' : 'Inactivo';
  }
  
  // 🐴 ponytail: Simple mapping from prop to theme colors. No complex logic needed.
  const statusKey = finalStatus.toLowerCase() as keyof typeof theme.palette.status;
  const statusStyle = theme.palette.status[statusKey] || theme.palette.status.planificación;

  return (
    <Chip
      label={finalStatus}
      sx={{
        backgroundColor: statusStyle.background,
        color: statusStyle.text,
        fontWeight: 'bold',
        borderRadius: '16px', // Pill shape
      }}
    />
  );
};

export default StatusChip;
