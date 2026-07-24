import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Stack } from '@mui/material';
import { UserProfile } from '../../types/user';
import { format } from 'date-fns';

interface ProfileDetailsCardProps {
  user: UserProfile;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  JUDGE: 'Jurado',
  MENTOR: 'Mentor',
  PARTICIPANT: 'Participante',
  NGO_MANAGER: 'Gestor ONG',
  COMPANY_MANAGER: 'Gestor Empresa',
};

const RoleChip: React.FC<{ role: string }> = ({ role }) => (
  <Chip
    label={ROLE_LABELS[role] || role}
    sx={{
      backgroundColor: 'primary.light',
      color: 'primary.contrastText',
      fontWeight: 'bold',
    }}
  />
);

const ProfileDetailsCard: React.FC<ProfileDetailsCardProps> = ({ user }) => {
  const roleNames: string[] = [];

  const rawList = (user as any).userRoles || user.roles || [];
  if (Array.isArray(rawList)) {
    rawList.forEach((r: any) => {
      if (typeof r === 'string') {
        roleNames.push(r);
      } else if (r?.role?.name) {
        roleNames.push(r.role.name);
      } else if (r?.name) {
        roleNames.push(r.name);
      }
    });
  }

  const uniqueRoles = Array.from(new Set(roleNames));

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
              {uniqueRoles.length > 0 ? (
                uniqueRoles.map((role) => <RoleChip key={role} role={role} />)
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Sin roles asignados
                </Typography>
              )}
            </Stack>
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              Miembro desde
            </Typography>
            <Typography variant="body1" color="text.primary">
              {user.createdAt ? format(new Date(user.createdAt), 'dd/MM/yyyy') : '-'}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ProfileDetailsCard;