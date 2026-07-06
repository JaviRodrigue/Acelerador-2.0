import React, { useEffect, useState } from 'react';
import { Box, Typography, CircularProgress, Alert, Grid } from '@mui/material';
import { getMineCertificates } from '../../api/certificates.service';
import { Certificate } from '../../types/certificate';
import CertificateCard from './CertificateCard';

const CertificatesList: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const data = await getMineCertificates();
        setCertificates(data);
      } catch (err) {
        setError('No se pudieron cargar los certificados. Por favor, intente de nuevo más tarde.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error" sx={{ my: 4 }}>{error}</Alert>;
  }

  return (
    <Box sx={{ mt: 5 }}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold', mb: 3 }}>
        Mis Certificados
      </Typography>
      {certificates.length > 0 ? (
        <Grid container spacing={3}>
          {certificates.map((cert) => (
            <Grid item="true" component="div" key={cert.id} xs={12} sm={6} md={4}>
              <CertificateCard certificate={cert} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Typography>No tienes certificados aún.</Typography>
      )}
    </Box>
  );
};

export default CertificatesList;
