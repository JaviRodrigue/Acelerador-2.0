import React from 'react';
import { Box } from '@mui/material';
import SectionTitle from './SectionTitle';
import TimelineStep from './TimelineStep';

const steps = [
  { title: 'Planificación', description: 'Definición de la edición.' },
  { title: 'Convocatoria', description: 'Inscripción de ONGs.' },
  { title: 'Armado de equipos', description: 'Asignación de mentores.' },
  { title: 'Desarrollo', description: 'Ejecución de proyectos.' },
  { title: 'Evaluación', description: 'Seguimiento y feedback.' },
  { title: 'Finalización', description: 'Cierre de la edición.' },
];

const ProgramFlowSection: React.FC = () => {
  return (
    <Box component="section" sx={{ py: 8 }}>
      <SectionTitle title="¿Cómo funciona el Programa?" />
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: { xs: 4, sm: 0 },
        position: 'relative',
      }}>
        {steps.map((step, index) => (
          <TimelineStep
            key={index}
            title={step.title}
            description={step.description}
            isFirst={index === 0}
            isLast={index === steps.length - 1}
          />
        ))}
      </Box>
    </Box>
  );
};

export default ProgramFlowSection;
