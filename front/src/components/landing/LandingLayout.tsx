import React from 'react';
import { Box, Container } from '@mui/material';
import Navbar from './Navbar';
import Footer from './Footer';

interface LandingLayoutProps {
  children: React.ReactNode;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({ children }) => {
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      backgroundColor: 'background.default'
    }}>
      <Navbar />
      <Container component="main" maxWidth="lg" sx={{ mt: 12, mb: 10 }}>
        {children}
      </Container>
      <Footer />
    </Box>
  );
};

export default LandingLayout;
