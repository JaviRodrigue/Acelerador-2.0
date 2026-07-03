import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, CircularProgress, Alert, Grid } from '@mui/material';
import { useAuth } from '../hooks/useAuth';
import { getUserById } from '../api/users.service';
import { UserProfile } from '../types/user';
import ProfileCard from '../components/Perfil/ProfileCard';
import ProfileDetailsCard from '../components/Perfil/ProfileDetailsCard';

const PerfilPage: React.FC = () => {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!authUser) {
        setError('No se pudo cargar la información del usuario.');
        setLoading(false);
        return;
      }
      try {
        const data = await getUserById(authUser.id);
        setUser(data);
      } catch (err) {
        setError('Error al cargar el perfil. Por favor, intente de nuevo más tarde.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [authUser]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !user) {
    return <Alert severity="error">{error || 'No se pudo cargar el perfil.'}</Alert>;
  }

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Mi Perfil
        </Typography>
        <Button variant="contained" color="primary">
          Editar Perfil
        </Button>
      </Box>
      
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <ProfileCard user={user} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <ProfileDetailsCard user={user} />
        </Grid>
      </Grid>
    </Box>
  );
};

export default PerfilPage;
