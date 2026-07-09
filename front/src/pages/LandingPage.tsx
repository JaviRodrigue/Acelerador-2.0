import React from 'react';
import { Box, Divider } from '@mui/material';
import LandingLayout from '../components/landing/LandingLayout';
import WelcomeSection from '../components/landing/WelcomeSection';
import StatisticsSection from '../components/landing/StatisticsSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import ProgramFlowSection from '../components/landing/ProgramFlowSection';
import RolesSection from '../components/landing/RolesSection';
import AccessSection from '../components/landing/AccessSection';

const LandingPage: React.FC = () => {
  return (
    <LandingLayout>
<Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 8, md: 12 } }}>
         <WelcomeSection />
         <StatisticsSection />
         <FeaturesSection />
        <Divider />
        <ProgramFlowSection />
        <Divider />
        <RolesSection />
        <Divider />
        <AccessSection />
      </Box>
    </LandingLayout>
  );
};

export default LandingPage;
