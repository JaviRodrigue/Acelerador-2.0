import { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box, Alert,
} from '@mui/material';
import type { UserProfile } from '../../types/user';
import { updateUser } from '../../api/users.service';
import { getApiError } from '../../api/auth.service';

interface ProfileEditModalProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateSuccess: () => void;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ open, onClose, user, onUpdateSuccess }) => {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) return;
    setSaving(true);
    setError('');
    try {
      await updateUser(user.id, { firstName: firstName.trim(), lastName: lastName.trim() });
      onUpdateSuccess();
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Editar Perfil</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Nombre" fullWidth value={firstName} onChange={e => setFirstName(e.target.value)} />
          <TextField label="Apellido" fullWidth value={lastName} onChange={e => setLastName(e.target.value)} />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancelar</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving || !firstName.trim() || !lastName.trim()}>
          {saving ? 'Guardando...' : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProfileEditModal;
