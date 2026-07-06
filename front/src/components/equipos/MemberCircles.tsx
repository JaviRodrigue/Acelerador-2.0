import React from 'react';
import { Avatar, AvatarGroup, useTheme } from '@mui/material';

interface MemberCirclesProps {
  count: number;
}

// 🐴 ponytail: Using MUI's AvatarGroup is simpler than manual positioning with CSS.
// We don't have member data here, so we just render placeholders based on the count.
const MemberCircles: React.FC<MemberCirclesProps> = ({ count }) => {
  const theme = useTheme();

  return (
    <AvatarGroup max={4}>
      {Array.from({ length: count }).map((_, index) => (
        <Avatar
          key={index}
          sx={{
            backgroundColor: index % 2 === 0 ? theme.palette.secondary.main : theme.palette.primary.main,
            width: 32,
            height: 32,
            fontSize: '0.875rem',
            // A subtle border to help with visual separation on white backgrounds
            border: `2px solid ${theme.palette.background.paper}`, 
          }}
        >
        </Avatar>
      ))}
    </AvatarGroup>
  );
};

export default MemberCircles;
