import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Chip,
  Alert,
  Button,
  Collapse,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Followup,
  FOLLOWUP_CATEGORY_LABELS,
  FOLLOWUP_CATEGORY_COLORS,
  FollowupCategory,
} from '../../types/followup';
import FollowupForm from './FollowupForm';

interface FollowupItemProps {
  followup: Followup;
}

const FollowupItem: React.FC<FollowupItemProps> = ({ followup }) => {
  const categoryColor =
    FOLLOWUP_CATEGORY_COLORS[followup.category as FollowupCategory] ?? '#757575';
  const categoryLabel =
    FOLLOWUP_CATEGORY_LABELS[followup.category as FollowupCategory] ??
    followup.category;

  return (
    <Box
      sx={{
        p: 2.5,
        backgroundColor: followup.isAlert ? 'rgba(237, 108, 2, 0.06)' : 'grey.100',
        borderRadius: 2,
        borderLeft: followup.isAlert ? '4px solid' : '4px solid transparent',
        borderColor: followup.isAlert ? 'warning.main' : 'transparent',
      }}
    >
      <Stack spacing={1.5}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2" sx={{ color: 'secondary.main', fontWeight: 'bold' }}>
              {followup.teamName ?? 'Equipo'}
            </Typography>
            {followup.isAlert && (
              <WarningAmberIcon sx={{ color: 'warning.main', fontSize: 18 }} />
            )}
            <Chip
              label={categoryLabel}
              size="small"
              sx={{
                backgroundColor: categoryColor,
                color: '#fff',
                fontWeight: 500,
                height: 24,
                fontSize: '0.75rem',
              }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {formatDistanceToNow(new Date(followup.createdAt), {
              addSuffix: true,
              locale: es,
            })}
          </Typography>
        </Box>

        {followup.isAlert && (
          <Alert severity="warning" sx={{ py: 0 }}>
            Alerta crítica
          </Alert>
        )}

        <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.6 }}>
          {followup.content}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.secondary">
            {`Por: ${followup.authorName ?? 'Desconocido'}`}
          </Typography>
          {followup.participantName && (
            <Typography variant="caption" color="text.secondary">
              {`Para: ${followup.participantName}`}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
};

interface FollowupTimelineProps {
  followups: Followup[];
  teams?: { id: string; name: string; participants: { id: string; firstName: string; lastName: string; email: string }[] }[];
  onSuccess?: () => void;
  showAddButton?: boolean;
}

const FollowupTimeline: React.FC<FollowupTimelineProps> = ({
  followups,
  teams = [],
  onSuccess,
  showAddButton = false,
}) => {
  const safeFollowups = followups || [];
  const [showForm, setShowForm] = useState(false);

  return (
    <Card sx={{ minHeight: showAddButton ? 400 : 'auto' }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Observaciones recientes
          </Typography>
          {showAddButton && teams.length > 0 && (
            <Button
              variant="contained"
              color="secondary"
              startIcon={showForm ? <CloseIcon /> : <AddIcon />}
              onClick={() => setShowForm(!showForm)}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              {showForm ? 'Cancelar' : 'Nueva observación'}
            </Button>
          )}
        </Box>

        <Collapse in={showForm}>
          <Box sx={{ mb: 3 }}>
            <FollowupForm teams={teams} onSuccess={() => { onSuccess?.(); setShowForm(false); }} />
          </Box>
        </Collapse>

        {safeFollowups.length === 0 ? (
          <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
            No hay observaciones registradas.
          </Typography>
        ) : (
          <Box
            sx={{
              maxHeight: showAddButton ? 520 : 'none',
              overflowY: showAddButton ? 'auto' : 'visible',
              pr: showAddButton ? 1 : 0,
            }}
          >
            <Stack spacing={2}>
              {safeFollowups.map((f) => (
                <FollowupItem key={f.id} followup={f} />
              ))}
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default FollowupTimeline;
