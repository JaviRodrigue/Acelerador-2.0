import React from 'react';
import { Avatar, AvatarGroup, useTheme } from '@mui/material';

interface Member {
  // In a real scenario, this would have more properties like name, avatarUrl, etc.
  id: number;
}

interface MemberCirclesProps {
  members: Member[];
}

// 🐴 ponytail: Using MUI's AvatarGroup is simpler than manual positioning with CSS.
// The "gradient" is simplified by just using a couple of shades from the theme.
const MemberCircles: React.FC<MemberCirclesProps> = ({ members }) => {
  const theme = useTheme();

  return (
    <AvatarGroup max={4}>
      {members.map((member, index) => (
        <Avatar
          key={member.id}
          sx={{
            backgroundColor: index % 2 === 0 ? theme.palette.secondary.main : theme.palette.primary.main,
            width: 32,
            height: 32,
            fontSize: '0.875rem',
            // A subtle border to help with visual separation on white backgrounds
            border: `2px solid ${theme.palette.background.paper}`, 
          }}
        >
          {/* In a real app, you'd show initials or an image */}
        </Avatar>
      ))}
    </AvatarGroup>
  );
};

export default MemberCircles;
