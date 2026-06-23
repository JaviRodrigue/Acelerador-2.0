import React from 'react';
import { Chip, useTheme } from '@mui/material';

type Status = 'Activo' | 'Pausado' | 'Rechazada' | 'Planificación' | 'Finalizada' | 'Ejecución';

interface StatusChipProps {
  status: Status;
}

const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const theme = useTheme();
  
  // 🐴 ponytail: Simple mapping from prop to theme colors. No complex logic needed.
  const statusKey = status.toLowerCase() as keyof typeof theme.palette.status;
  const statusStyle = theme.palette.status[statusKey] || theme.palette.status.planificación;

  return (
    <Chip
      label={status}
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
