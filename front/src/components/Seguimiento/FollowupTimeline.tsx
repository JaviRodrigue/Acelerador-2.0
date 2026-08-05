import React, { useState, useEffect, useRef } from 'react';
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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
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
  highlighted?: boolean;
  onViewDetail: (followup: Followup) => void;
}

const FollowupItem: React.FC<FollowupItemProps> = ({ followup, highlighted, onViewDetail }) => {
  const categoryColor =
    FOLLOWUP_CATEGORY_COLORS[followup.category as FollowupCategory] ?? '#757575';
  const categoryLabel =
    FOLLOWUP_CATEGORY_LABELS[followup.category as FollowupCategory] ??
    followup.category;

  return (
    <Box
      id={`followup-${followup.id}`}
      sx={{
        p: 2.5,
        backgroundColor: followup.isAlert ? 'rgba(237, 108, 2, 0.06)' : 'grey.100',
        borderRadius: 2,
        borderLeft: followup.isAlert ? '4px solid' : '4px solid transparent',
        borderColor: followup.isAlert ? 'warning.main' : 'transparent',
        transition: 'box-shadow 0.3s, border-color 0.3s',
        ...(highlighted && {
          boxShadow: '0 0 0 2px #ed6c02',
          borderColor: 'warning.main',
          borderLeft: '4px solid',
          animation: 'highlightFade 3s ease-out forwards',
        }),
        '@keyframes highlightFade': {
          '0%': { boxShadow: '0 0 0 4px #ed6c02', backgroundColor: 'rgba(237, 108, 2, 0.15)' },
          '100%': { boxShadow: 'none', backgroundColor: followup.isAlert ? 'rgba(237, 108, 2, 0.06)' : 'grey.100' },
        },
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

        {followup.title && (
          <Typography variant="subtitle2" color="text.primary" sx={{ fontWeight: 700 }}>
            {followup.title}
          </Typography>
        )}

        <Typography variant="body2" sx={{ color: '#1e293b', whiteSpace: 'pre-wrap' }}>
          {followup.content}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {`Por: ${followup.authorName ?? 'Desconocido'}`}
            </Typography>
            {followup.participantName && (
              <Typography variant="caption" color="text.secondary">
                {`Para: ${followup.participantName}`}
              </Typography>
            )}
          </Box>
          <IconButton
            size="small"
            onClick={() => onViewDetail(followup)}
            sx={{ color: 'primary.main' }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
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
  highlightId?: string;
}

const FollowupTimeline: React.FC<FollowupTimelineProps> = ({
  followups,
  teams = [],
  onSuccess,
  showAddButton = false,
  highlightId,
}) => {
  const safeFollowups = followups || [];
  const [showForm, setShowForm] = useState(false);
  const highlightedRef = useRef<HTMLDivElement | null>(null);
  const [detailFollowup, setDetailFollowup] = useState<Followup | null>(null);

  useEffect(() => {
    if (highlightId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`followup-${highlightId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          highlightedRef.current = el as HTMLDivElement;
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [highlightId]);

  return (
    <>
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
                  <FollowupItem
                    key={f.id}
                    followup={f}
                    highlighted={f.id === highlightId}
                    onViewDetail={setDetailFollowup}
                  />
                ))}
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!detailFollowup}
        onClose={() => setDetailFollowup(null)}
        maxWidth="sm"
        fullWidth
      >
        {detailFollowup && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {detailFollowup.title ?? 'Sin título'}
              </Typography>
              <IconButton onClick={() => setDetailFollowup(null)} size="small">
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ overflowX: 'hidden', overflowY: 'auto' }}>
              <Box sx={{ minHeight: 300 }}>
                <Stack spacing={2}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Typography variant="subtitle2" color="text.secondary">Equipo:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {detailFollowup.teamName ?? 'Sin equipo'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <Typography variant="subtitle2" color="text.secondary">Categoría:</Typography>
                  <Chip
                    label={FOLLOWUP_CATEGORY_LABELS[detailFollowup.category as FollowupCategory] ?? detailFollowup.category}
                    size="small"
                    sx={{
                      backgroundColor: FOLLOWUP_CATEGORY_COLORS[detailFollowup.category as FollowupCategory] ?? '#757575',
                      color: '#fff',
                      fontWeight: 500,
                    }}
                  />
                </Box>
                {detailFollowup.isAlert && (
                  <Alert severity="warning" sx={{ py: 0 }}>
                    Alerta crítica
                  </Alert>
                )}
                <Typography variant="body2" color="text.primary" sx={{ lineHeight: 1.8, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {detailFollowup.content}
                </Typography>
                </Stack>
              </Box>
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between', px: 3 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {`Por: ${detailFollowup.authorName ?? 'Desconocido'}`}
                </Typography>
                {detailFollowup.participantName && (
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                    {`Para: ${detailFollowup.participantName}`}
                  </Typography>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary">
                {formatDistanceToNow(new Date(detailFollowup.createdAt), {
                  addSuffix: true,
                  locale: es,
                })}
              </Typography>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
};

export default FollowupTimeline;
