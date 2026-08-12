import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import Navbar from '../landing/Navbar';

interface AuthLayoutProps {
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({ subtitle, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F8FAFC',
        px: 2,
        pt: 10,
      }}
    >
      <Navbar />
      <Card
        sx={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 4,
          boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
        }}
      >
        <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Box
            component="img"
            src="/polo-it-logo.jpg"
            alt="Polo IT Logo"
            sx={{ height: 64, width: 64, objectFit: 'contain', mb: 2, borderRadius: '50%' }}
          />
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, textAlign: 'center', mb: 0.5, color: '#0F172A', width: '100%' }}
          >
            Acelerador POLO
          </Typography>
          <Typography
            variant="body2"
            sx={{ textAlign: 'center', mb: 4, color: '#64748B' }}
          >
            {subtitle}
          </Typography>
          {children}
        </CardContent>
      </Card>
    </Box>
  );
}
