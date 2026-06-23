import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Button,
  Divider,
  TextField,
  Typography,
} from '@mui/material';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getApiError } from '../api/auth.service';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Ingresá a tu cuenta">
      <Box component="form" onSubmit={handleSubmit}>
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
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
        </Button>
      </Box>

      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" sx={{ color: '#64748B', px: 1 }}>
          o continuar con
        </Typography>
      </Divider>

      <Button
        variant="outlined"
        fullWidth
        sx={{
          py: 1.5,
          textTransform: 'none',
          fontWeight: 500,
          color: '#0F172A',
          borderColor: '#E2E8F0',
          '&:hover': { borderColor: '#CBD5E1', bgcolor: '#F8FAFC' },
        }}
      >
        Continuar con Google
      </Button>

      <Typography
        variant="body2"
        sx={{ textAlign: 'center', mt: 3, color: '#64748B' }}
      >
        ¿No tenés cuenta?{' '}
        <Link
          to="/register"
          style={{ color: '#6366F1', textDecoration: 'none', fontWeight: 600 }}
        >
          Registrate
        </Link>
      </Typography>
    </AuthLayout>
  );
}
