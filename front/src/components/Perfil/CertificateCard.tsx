import React from 'react';
import { Card, CardContent, Typography, Box, Chip, IconButton, Tooltip } from '@mui/material';
import { styled } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import DownloadIcon from '@mui/icons-material/Download';
import jsPDF from 'jspdf';
import { useAuth } from '../../hooks/useAuth';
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
  const { editionName, type, issuedAt } = certificate as any;

  const certificateTypeLabel: Record<CertificateType, string> = {
    [CertificateType.PARTICIPATION]: 'Participación',
    [CertificateType.MENTORSHIP]: 'Mentoría',
    [CertificateType.JUDGE]: 'Jurado',
  };

  const certificateTypeColor: Record<CertificateType, 'secondary' | 'success' | 'info'> = {
    [CertificateType.PARTICIPATION]: 'secondary',
    [CertificateType.MENTORSHIP]: 'success',
    [CertificateType.JUDGE]: 'info',
  };
  const { user } = useAuth();

  const handleDownload = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();

    // 1. Draw elegant borders
    // Outer border
    doc.setDrawColor(26, 35, 126); // #1a237e
    doc.setLineWidth(2);
    doc.rect(10, 10, width - 20, height - 20);
    // Inner border
    doc.setDrawColor(124, 77, 255); // #7c4dff
    doc.setLineWidth(0.5);
    doc.rect(15, 15, width - 30, height - 30);

    // 2. Add Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(32);
    doc.setTextColor(26, 35, 126);
    doc.text('CERTIFICADO DE RECONOCIMIENTO', width / 2, 50, { align: 'center' });

    // 3. Subtitle / Presentation
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(16);
    doc.setTextColor(50, 50, 50);
    doc.text('Se otorga el presente certificado a:', width / 2, 70, { align: 'center' });

    // 4. User Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(0, 0, 0);
    const userName = user ? `${user.firstName} ${user.lastName}` : 'Participante';
    doc.text(userName, width / 2, 90, { align: 'center' });

    // 5. Description Body
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(14);
    doc.setTextColor(70, 70, 70);
    const textLines = doc.splitTextToSize(
      `Por su invaluable participación y aporte en la creación de un proyecto para la edición "${editionName}". Su dedicación, esfuerzo y propuestas de solución han contribuido significativamente al éxito y desarrollo de las ONG involucradas.`,
      width - 80
    );
    doc.text(textLines, width / 2, 110, { align: 'center' });

    // 6. Signatures or footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(26, 35, 126);
    
    // Date
    doc.text(`Fecha de emisión: ${new Date(issuedAt).toLocaleDateString('es-AR')}`, width / 2, 160, { align: 'center' });

    // Signature Line
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.5);
    doc.line(width / 2 - 40, 180, width / 2 + 40, 180);
    doc.text('Dirección del Programa', width / 2, 187, { align: 'center' });

    // Save
    doc.save(`Certificado_${editionName}_${userName.replace(' ', '_')}.pdf`);
  };

  return (
    <StyledCard>
      <IconContainer>
        <SchoolIcon sx={{ fontSize: 50 }} />
      </IconContainer>
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          {editionName || 'Edición'}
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
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
          <Tooltip title="Descargar PDF" arrow>
            <IconButton 
              color="primary" 
              onClick={handleDownload}
              size="large"
              sx={{ bgcolor: 'rgba(26, 35, 126, 0.08)' }}
            >
              <DownloadIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default CertificateCard;
