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
} from '@mui/material';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../api/auth.service';
import { getAllOrganizations } from '../api/organizations.service';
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

  useEffect(() => {
    getAllOrganizations()
      .then(data => setOrgs(data.filter(o => o.type === 'NGO')))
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
      await register({ firstName, lastName, email, password, organizationId });
      navigate('/');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Creá tu cuenta">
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
    </AuthLayout>
  );
}
