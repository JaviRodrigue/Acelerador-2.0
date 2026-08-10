import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  List, ListItem, ListItemText, Checkbox, Typography, Box, CircularProgress,
  TextField
} from '@mui/material';

interface PastUser {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  organizationId?: string;
  organizationName?: string;
}

interface PastUsersDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  fetchUsers: () => Promise<PastUser[]>;
  onAdd: (userIds: string[]) => Promise<void>;
}

export default function PastUsersDialog({ open, onClose, title, fetchUsers, onAdd }: PastUsersDialogProps) {
  const [users, setUsers] = useState<PastUser[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (open) {
      loadUsers();
      setSelectedIds(new Set());
      setSearchQuery('');
    }
  }, [open]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleSubmit = async () => {
    if (selectedIds.size === 0) return;
    setSubmitting(true);
    try {
      await onAdd(Array.from(selectedIds));
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(searchLower) ||
      u.lastName.toLowerCase().includes(searchLower) ||
      u.email.toLowerCase().includes(searchLower) ||
      (u.organizationName && u.organizationName.toLowerCase().includes(searchLower))
    );
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2, pt: 1 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Buscar por nombre, email u organización..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Box>
        {loading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress />
          </Box>
        ) : users.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
            No se encontraron usuarios aprobados en ediciones anteriores que no estén en la actual.
          </Typography>
        ) : filteredUsers.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
            No hay resultados para la búsqueda.
          </Typography>
        ) : (
          <List sx={{ width: '100%', bgcolor: 'background.paper', maxHeight: 300, overflow: 'auto' }}>
            {filteredUsers.map((user) => {
              const labelId = `checkbox-list-label-${user.userId}`;
              return (
                <ListItem
                  key={user.userId}
                  disablePadding
                >
                  <Button
                    onClick={() => handleToggle(user.userId)}
                    sx={{ width: '100%', textTransform: 'none', textAlign: 'left', color: 'inherit', display: 'flex', justifyContent: 'flex-start' }}
                  >
                    <Checkbox
                      edge="start"
                      checked={selectedIds.has(user.userId)}
                      tabIndex={-1}
                      disableRipple
                      inputProps={{ 'aria-labelledby': labelId }}
                    />
                    <ListItemText
                      id={labelId}
                      primary={`${user.firstName} ${user.lastName}`}
                      secondary={`${user.email} ${user.organizationName ? `- ${user.organizationName}` : ''}`}
                    />
                  </Button>
                </ListItem>
              );
            })}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>Cancelar</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={submitting || selectedIds.size === 0}
        >
          {submitting ? 'Agregando...' : `Agregar Seleccionados (${selectedIds.size})`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
