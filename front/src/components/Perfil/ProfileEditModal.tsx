import React, { useState } from 'react';
import { Modal, Box, Typography, Button, IconButton, TextField, Stack } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { UserProfile } from '../../types/user';
import { updateUser } from '../../api/users.service';

interface ProfileEditModalProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateSuccess: () => void; // Ponytail: Add callback for successful update
}

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ open, onClose, user, onUpdateSuccess }) => {
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');

  const handleSave = async () => {
    try {
      const updatedUser = await updateUser(user.id, { firstName, lastName, avatarUrl });
      console.log('Perfil actualizado con éxito:', updatedUser);
      onUpdateSuccess(); // Notify parent of successful update
      onClose(); // Close the modal
    } catch (error) {
      console.error('Error al actualizar el perfil:', error);
      // Ponytail: In a real app, you'd show a user-friendly error message here (e.g., a Snackbar)
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box sx={style}>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography id="modal-title" variant="h6" component="h2" sx={{ mb: 2 }}>
          Editar Perfil
        </Typography>
        <Stack spacing={2}>
          <TextField
            label="Nombre"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            fullWidth
          />
          <TextField
            label="Apellido"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            fullWidth
          />
          <TextField
            label="URL del Avatar"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            fullWidth
          />
        </Stack>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button variant="outlined" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="contained" onClick={handleSave}>
            Guardar Cambios
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default ProfileEditModal;
