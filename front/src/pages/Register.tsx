import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Typography,
} from '@mui/material';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../api/auth.service';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await register({ firstName, lastName, email, password });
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
          sx={{ mb: 3 }}
        />

        {error && (
          <Typography color="error" variant="body2" sx={{ mb: 2 }}>
            {error}
          </Typography>
        )}

        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={loading}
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
