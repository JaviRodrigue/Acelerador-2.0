import { Box, Typography, Paper } from '@mui/material';

interface MetricCardProps {
  label: string;
  value: number | string;
  footer?: string;
  footerColor?: string;
}

export default function MetricCard({ label, value, footer, footerColor }: MetricCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        flex: '1 1 160px',
        minWidth: 140,
        p: 2.5,
        borderRadius: 2,
        borderColor: '#e0e0e0',
        bgcolor: '#fff',
      }}
    >
      <Typography variant="caption" sx={{ color: '#9e9e9e', fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e', mt: 0.5 }}>
        {value}
      </Typography>
      {footer && (
        <Typography variant="caption" sx={{ color: footerColor ?? '#2e7d32', display: 'block', mt: 0.5 }}>
          {footer}
        </Typography>
      )}
    </Paper>
  );
}
