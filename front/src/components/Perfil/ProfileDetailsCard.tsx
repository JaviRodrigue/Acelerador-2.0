import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack, Button, Modal } from '@mui/material';
import { UserProfile } from '../../types/user';
import { format } from 'date-fns';
import ProfileEditModal from './ProfileEditModal';

interface ProfileDetailsCardProps {
  user: UserProfile;
}

const RoleChip: React.FC<{ role: string }> = ({ role }) => (
  <Chip label={role} sx={{
    backgroundColor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 'bold',
  }} />
);

const ProfileDetailsCard: React.FC<ProfileDetailsCardProps> = ({ user }) => {
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleOpenEditModal = () => setOpenEditModal(true);
  const handleCloseEditModal = () => setOpenEditModal(false);

  return (
    <Card sx={{ flexGrow: 1 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Detalles de la cuenta
        </Typography>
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
        <ProfileEditModal open={openEditModal} onClose={handleCloseEditModal} />
      </CardContent>
    </Card>
  );
};

export default ProfileDetailsCard;
