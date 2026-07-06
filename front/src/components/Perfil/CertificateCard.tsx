import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { styled } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import { Certificate, CertificateType } from '../../types/certificate';

interface CertificateCardProps {
  certificate: Certificate;
}

const StyledCard = styled(Card)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[3],
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[6],
  },
}));

const IconContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(3),
  color: theme.palette.common.white,
  backgroundColor: theme.palette.primary.main,
}));

const CertificateCard: React.FC<CertificateCardProps> = ({ certificate }) => {
  const { edition, type, issuedAt } = certificate;

  const certificateTypeLabel = {
    [CertificateType.PARTICIPATION]: 'Participación',
    [CertificateType.COMPLETION]: 'Finalización',
  };

  const certificateTypeColor = {
    [CertificateType.PARTICIPATION]: 'secondary',
    [CertificateType.COMPLETION]: 'success',
  } as const;

  return (
    <StyledCard>
      <IconContainer>
        <SchoolIcon sx={{ fontSize: 50 }} />
      </IconContainer>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          {edition.name}
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
          <Chip 
            label={certificateTypeLabel[type]} 
            color={certificateTypeColor[type]}
            size="small"
          />
          <Typography variant="body2" color="text.secondary">
            {new Date(issuedAt).toLocaleDateString()}
          </Typography>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default CertificateCard;
