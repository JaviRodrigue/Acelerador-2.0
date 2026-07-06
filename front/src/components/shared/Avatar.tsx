// ponytail: No need for a fancy color library, a simple hash will do for pseudo-random-but-consistent colors.

import React from 'react';

interface AvatarProps {
  src: string | null | undefined;
  name: string;
  size?: number;
}

const COLORS = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#4ade80', '#34d399', '#22d3ee', '#60a5fa', '#818cf8', '#a78bfa'];

const getInitials = (name: string) => {
  const [firstName, lastName] = name.split(' ');
  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`;
  }
  return name.substring(0, 2);
};

const colorHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % COLORS.length);
}

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 40 }) => {
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: `${size / 2.5}px`,
  };

  if (src) {
    return <img src={src} alt={name} style={style} />;
  }

  const backgroundColor = COLORS[colorHash(name)];

  return (
    <div style={{ ...style, backgroundColor }}>
      {getInitials(name)}
    </div>
  );
};
