import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { UserProfile } from '../../types/user';
import { Avatar } from '../shared/Avatar';
import StatusChip from '../shared/StatusChip';

interface ProfileCardProps {
  user: UserProfile;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ user }) => {
  return (
    <Card>
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size={100} />
        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
            {`${user.firstName} ${user.lastName}`}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
        <Box sx={{ mt: 2 }}>
          <StatusChip active={user.active} />
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProfileCard;
