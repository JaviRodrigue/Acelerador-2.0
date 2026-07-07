import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { UserProfile } from '../../types/user';
import { format } from 'date-fns';
import ProfileEditModal from './ProfileEditModal';

interface ProfileDetailsCardProps {
  user: UserProfile;
  onUpdate: () => void;
}

const RoleChip: React.FC<{ role: string }> = ({ role }) => (
  <Chip label={role} sx={{
    backgroundColor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 'bold',
  }} />
);

const ProfileDetailsCard: React.FC<ProfileDetailsCardProps> = ({ user, onUpdate }) => {
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleOpenEditModal = () => setOpenEditModal(true);
  const handleCloseEditModal = () => setOpenEditModal(false);

  const handleUpdateSuccess = () => {
    handleCloseEditModal();
    onUpdate();
  }

  return (
    <Card sx={{ flexGrow: 1 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Detalles de la cuenta
          </Typography>
          <IconButton onClick={handleOpenEditModal} size="small">
            <EditIcon />
          </IconButton>
        </Box>
        <Stack spacing={2}>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Roles asignados
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              {user.roles?.map(role => role.role?.name && <RoleChip key={role.role.name} role={role.role.name} />)}
            </Stack>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Miembro desde
            </Typography>
            <Typography variant="body1" color="text.primary">
              {format(new Date(user.createdAt), 'dd/MM/yyyy')}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              ID de Usuario
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              {user.id}
            </Typography>
          </Box>
        </Stack>
        <ProfileEditModal 
          open={openEditModal} 
          onClose={handleCloseEditModal} 
          user={user}
          onUpdateSuccess={handleUpdateSuccess}
        />
      </CardContent>
    </Card>
  );
};

export default ProfileDetailsCard;
