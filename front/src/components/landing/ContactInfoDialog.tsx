import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Tooltip,
  Alert,
} from '@mui/material';
import { ContentCopy } from '@mui/icons-material';
import { getPublicSettings } from '../../api/settings.service';

const DEFAULT_EMAIL = 'info@acelerador.com';

interface ContactInfoDialogProps {
  open: boolean;
  onClose: () => void;
}

const ContactInfoDialog: React.FC<ContactInfoDialogProps> = ({ open, onClose }) => {
  const [contactEmail, setContactEmail] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setContactEmail(null);
    setError(false);
    setCopied(false);
    getPublicSettings()
      .then((settings) => setContactEmail(settings.contactEmail))
      .catch(() => setError(true));
  }, [open]);

  const handleCopy = async () => {
    const email = contactEmail ?? DEFAULT_EMAIL;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Contacto</DialogTitle>
      <DialogContent dividers>
        {error ? (
          <Alert severity="warning" sx={{ mb: 1 }}>
            No pudimos obtener el email de contacto. Probá escribirnos a{' '}
            <a href={`mailto:${DEFAULT_EMAIL}`}>{DEFAULT_EMAIL}</a>.
          </Alert>
        ) : contactEmail === null ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Podés ponerte en contacto con nosotros a través del siguiente email:
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                p: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {contactEmail}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Tooltip title={copied ? '¡Copiado!' : 'Copiar'}>
                  <IconButton onClick={handleCopy} size="small">
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: 'none' }}>
          Cerrar
        </Button>
        {contactEmail && (
          <Button
            component="a"
            href={`mailto:${contactEmail}`}
            variant="contained"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Escribir
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ContactInfoDialog;
