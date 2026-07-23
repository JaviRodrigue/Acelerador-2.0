import React from 'react';
import {
  Box, Paper, Typography, Button, Stepper, Step, StepLabel, Alert, Chip,
} from '@mui/material';
import { ArrowForward, Lock, CheckCircle, HourglassEmpty, Flag, FolderSpecial } from '@mui/icons-material';
import type { EditionStatus } from '../../types/edition';

export interface PhaseInfo {
  status: EditionStatus;
  label: string;
  stepIndex: number;
  description: string;
  allowed: string[];
  restricted: string[];
  nextStatus: EditionStatus | null;
  nextButtonText: string | null;
  icon: React.ReactNode;
}

export const PHASES_CONFIG: Record<EditionStatus, PhaseInfo> = {
  PLANNED: {
    status: 'PLANNED',
    label: 'Planificación',
    stepIndex: 0,
    description: 'Etapa inicial donde se configura la estructura de la edición, sus proyectos disponibles e hitos esperados.',
    allowed: [
      'Definir/editar nombre, descripción y fechas de inicio y fin.',
      'Crear y gestionar proyectos candidatos.',
      'Definir hitos y entregas esperadas.',
    ],
    restricted: [
      'Inscripción de participantes no disponible aún.',
      'No se pueden crear ni armar equipos.',
    ],
    nextStatus: 'OPEN',
    nextButtonText: 'Guardar y Pasar a Convocatoria',
    icon: <HourglassEmpty />,
  },
  OPEN: {
    status: 'OPEN',
    label: 'Convocatoria Abierta',
    stepIndex: 1,
    description: 'El programa se abre para recibir inscripciones de alumnos (ONG) y mentores (Empresas).',
    allowed: [
      'Inscribir y validar participantes y mentores.',
      'Aprobar o rechazar postulantes.',
      'Consultar proyectos e hitos.',
    ],
    restricted: [
      'Datos generales de la edición CONGELADOS (nombre, descripción, fechas).',
      'No se arman equipos todavía.',
    ],
    nextStatus: 'ACTIVE',
    nextButtonText: 'Cerrar Convocatoria y Pasar a Armado de Equipos',
    icon: <Flag />,
  },
  ACTIVE: {
    status: 'ACTIVE',
    label: 'Armado de Equipos & Ejecución',
    stepIndex: 2,
    description: 'Organización manual de equipos, asignación de proyectos y seguimiento del desarrollo.',
    allowed: [
      'Crear equipos y asignar participantes aprobados.',
      'Asignar mentores y proyectos a los equipos.',
      'Monitorear avances y actualizar estados manuales (p. ej. "Con alertas").',
    ],
    restricted: [
      'Datos generales de la edición CONGELADOS.',
      'Participante asignado a máximo 1 equipo por edición.',
    ],
    nextStatus: 'CLOSING',
    nextButtonText: 'Pasar a Evaluación y Cierre',
    icon: <CheckCircle />,
  },
  CLOSING: {
    status: 'CLOSING',
    label: 'En Evaluación / Cierre',
    stepIndex: 3,
    description: 'Finaliza el desarrollo. Jurados y Veedores externos evalúan los proyectos.',
    allowed: [
      'Facilitar la participación de Jurados y Veedores.',
      'Cargar y visualizar observaciones finales.',
    ],
    restricted: [
      'No se modifican equipos ni participantes.',
      'Sin scoring automatizado (evaluación cualitativa).',
    ],
    nextStatus: 'FINISHED',
    nextButtonText: 'Finalizar Edición',
    icon: <CheckCircle />,
  },
  FINISHED: {
    status: 'FINISHED',
    label: 'Finalizada',
    stepIndex: 4,
    description: 'Ciclo operativo concluido. Consolidación de resultados y acceso a talento.',
    allowed: [
      'Consolidar resultados finales y habilitar emisión de diplomas.',
      'Permitir acceso de lectura a empresas para ver historial de alumnos.',
    ],
    restricted: [
      'Modificaciones operativas cerradas.',
    ],
    nextStatus: 'ARCHIVED',
    nextButtonText: 'Archivar Edición',
    icon: <Flag />,
  },
  ARCHIVED: {
    status: 'ARCHIVED',
    label: 'Archivada',
    stepIndex: 5,
    description: 'Registro histórico definitivo de consulta.',
    allowed: [
      'Consulta de solo lectura de toda la información.',
    ],
    restricted: [
      'Edición completamente bloqueada (solo lectura).',
    ],
    nextStatus: null,
    nextButtonText: null,
    icon: <FolderSpecial />,
  },
};

const STEPS_LIST = [
  'Planificación',
  'Convocatoria',
  'Armado & Ejecución',
  'Evaluación / Cierre',
  'Finalizada',
  'Archivada',
];

interface PhaseStepperHeaderProps {
  status: EditionStatus;
  onOpenTransitionDialog: () => void;
  isSavingGeneral?: boolean;
}

export default function PhaseStepperHeader({
  status,
  onOpenTransitionDialog,
}: PhaseStepperHeaderProps) {
  const currentPhase = PHASES_CONFIG[status] ?? PHASES_CONFIG.PLANNED;

  return (
    <Paper sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      {/* Stepper horizontal */}
      <Stepper activeStep={currentPhase.stepIndex} alternativeLabel sx={{ mb: 3 }}>
        {STEPS_LIST.map((label, idx) => {
          const isCompleted = idx < currentPhase.stepIndex;
          const isCurrent = idx === currentPhase.stepIndex;
          return (
            <Step key={label} completed={isCompleted}>
              <StepLabel
                StepIconProps={{
                  sx: {
                    color: isCurrent ? '#6366F1' : isCompleted ? '#10B981' : '#CBD5E1',
                    '&.Mui-active': { color: '#6366F1' },
                    '&.Mui-completed': { color: '#10B981' },
                  },
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: isCurrent ? 700 : 500,
                    color: isCurrent ? '#4338CA' : isCompleted ? '#065F46' : '#64748B',
                  }}
                >
                  {label}
                </Typography>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>

      {/* Banner de Estado de Fase Actual */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 2,
          bgcolor: status === 'PLANNED' ? '#FEF3C7'
            : status === 'OPEN' ? '#DBEAFE'
            : status === 'ACTIVE' ? '#EDE9FE'
            : status === 'CLOSING' ? '#FEF3C7'
            : status === 'FINISHED' ? '#F1F5F9'
            : '#F8FAFC',
          border: '1px solid',
          borderColor: status === 'PLANNED' ? '#F59E0B'
            : status === 'OPEN' ? '#3B82F6'
            : status === 'ACTIVE' ? '#8B5CF6'
            : status === 'CLOSING' ? '#F59E0B'
            : status === 'FINISHED' ? '#94A3B8'
            : '#CBD5E1',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2,
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
              Fase Actual: {currentPhase.label}
            </Typography>
            {status !== 'PLANNED' && (
              <Chip
                icon={<Lock fontSize="small" sx={{ color: '#64748B !important' }} />}
                label="Datos generales congelados"
                size="small"
                sx={{ bgcolor: '#E2E8F0', color: '#334155', fontWeight: 600, fontSize: '0.75rem' }}
              />
            )}
          </Box>
          <Typography variant="body2" sx={{ color: '#334155', mb: 1 }}>
            {currentPhase.description}
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 1 }}>
            <Box sx={{ flex: 1, minWidth: 260 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#166534', display: 'block', mb: 0.5 }}>
                ✅ Permitido en esta fase:
              </Typography>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.8rem', color: '#14532D' }}>
                {currentPhase.allowed.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </Box>
            <Box sx={{ flex: 1, minWidth: 260 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#991B1B', display: 'block', mb: 0.5 }}>
                🚫 Restricciones:
              </Typography>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.8rem', color: '#7F1D1D' }}>
                {currentPhase.restricted.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </Box>
          </Box>
        </Box>

        {/* Botón Acción Principal de Transición de Fase */}
        {currentPhase.nextStatus && currentPhase.nextButtonText && (
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={onOpenTransitionDialog}
            sx={{
              bgcolor: '#6366F1',
              color: '#FFFFFF',
              fontWeight: 700,
              textTransform: 'none',
              px: 3,
              py: 1.5,
              borderRadius: 2,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.4)',
              '&:hover': { bgcolor: '#4F46E5' },
            }}
          >
            {currentPhase.nextButtonText}
          </Button>
        )}
      </Box>
    </Paper>
  );
}
