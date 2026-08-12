import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../api/auth.service';
import { getAllOrganizations } from '../api/organizations.service';
import { getCurrentEdition } from '../api/editions.service';
import { getPublicSettings } from '../api/settings.service';
import type { Organization } from '../types/organization';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [convocatoriaOpen, setConvocatoriaOpen] = useState<boolean | null>(null);
  const [contactEmail, setContactEmail] = useState('info@acelerador.com');

  useEffect(() => {
    getCurrentEdition()
      .then(edition => setConvocatoriaOpen(edition.status === 'OPEN'))
      .catch(() => setConvocatoriaOpen(false));
    getAllOrganizations()
      .then(data => setOrgs(data.filter(o => o.type === 'NGO')))
      .catch(() => {});
    getPublicSettings()
      .then(settings => setContactEmail(settings.contactEmail))
      .catch(() => {});
  }, []);

  const ngoOrgs = orgs;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!organizationId) {
      setError('Debe seleccionar una ONG');
      return;
    }

    setLoading(true);
    try {
      const result = await register({ firstName, lastName, email, password, organizationId });
      if (result.pendingApproval) {
        setPendingApproval(true);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Creá tu cuenta">
      {convocatoriaOpen === false ? (
        <Box sx={{ textAlign: 'center' }}>
          <Alert severity="warning" sx={{ mb: 3 }}>
            La convocatoria se encuentra cerrada en este momento.
          </Alert>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Convocatoria cerrada
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            No se están aceptando registros en este momento. Por favor, escribinos a {contactEmail} para más información.
          </Typography>
          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate('/login')}
            sx={{
              py: 1.5,
              bgcolor: '#6366F1',
              '&:hover': { bgcolor: '#4F46E5' },
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Ir a iniciar sesión
          </Button>
        </Box>
      ) : pendingApproval ? (
        <Box sx={{ textAlign: 'center' }}>
          <Alert severity="success" sx={{ mb: 3 }}>
            Tu cuenta ha sido creada exitosamente.
          </Alert>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            Esperando aprobación de la ONG
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Tu solicitud está siendo revisada. Una vez que la ONG apruebe tu cuenta, podrás iniciar sesión.
          </Typography>
          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate('/login')}
            sx={{
              py: 1.5,
              bgcolor: '#6366F1',
              '&:hover': { bgcolor: '#4F46E5' },
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Ir a iniciar sesión
          </Button>
        </Box>
      ) : (
      <>
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          label="Nombre"
          fullWidth
          required
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Apellido"
          fullWidth
          required
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Email"
          type="email"
          fullWidth
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Contraseña"
          type="password"
          fullWidth
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Confirmar contraseña"
          type="password"
          fullWidth
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth required sx={{ mb: 3 }}>
          <InputLabel>ONG</InputLabel>
          <Select
            value={organizationId}
            label="ONG"
            onChange={(e) => setOrganizationId(e.target.value)}
          >
            {ngoOrgs.map(o => (
              <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        {error && (
          <Typography color="error" variant="body2" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={loading || !organizationId}
          sx={{
            py: 1.5,
            bgcolor: '#6366F1',
            '&:hover': { bgcolor: '#4F46E5' },
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          {loading ? 'Creando cuenta...' : 'Crear cuenta'}
        </Button>
      </Box>

      <Typography
        variant="body2"
        sx={{ textAlign: 'center', mt: 3, color: '#64748B' }}
      >
        ¿Ya tenés cuenta?{' '}
        <Link
          to="/login"
          style={{ color: '#6366F1', textDecoration: 'none', fontWeight: 600 }}
        >
          Iniciá sesión
        </Link>
      </Typography>
      </>
      )}
    </AuthLayout>
  );
}
