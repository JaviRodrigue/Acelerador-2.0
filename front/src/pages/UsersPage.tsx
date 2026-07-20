import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Chip, CircularProgress, IconButton, Menu,
} from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import type { UserProfile, UserRole } from '../types/user';
import type { Edition, EditionInfo } from '../types/edition';
import { getFilteredUsers } from '../api/users.service';
import { getEditions, getCurrentEdition } from '../api/editions.service';
import { getApiError } from '../api/auth.service';

const ROLES = [
  { value: 'PARTICIPANT', label: 'Participante' },
  { value: 'MENTOR', label: 'Mentor' },
  { value: 'JUDGE', label: 'Juez' },
  { value: 'NGO_MANAGER', label: 'Gestor ONG' },
  { value: 'COMPANY_MANAGER', label: 'Gestor Empresa' },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  PARTICIPANT: 'Participante',
  MENTOR: 'Mentor',
  JUDGE: 'Juez',
  NGO_MANAGER: 'Gestor ONG',
  COMPANY_MANAGER: 'Gestor Empresa',
};

const ROLE_COLORS: Record<string, { bg: string; color: string }> = {
  ADMIN:            { bg: '#FEE2E2', color: '#DC2626' },
  PARTICIPANT:      { bg: '#DBEAFE', color: '#1D4ED8' },
  MENTOR:           { bg: '#EDE9FE', color: '#6D28D9' },
  JUDGE:            { bg: '#DCFCE7', color: '#16A34A' },
  NGO_MANAGER:      { bg: '#FEF3C7', color: '#D97706' },
  COMPANY_MANAGER:  { bg: '#F1F5F9', color: '#475569' },
};

const LIMIT = 20;

export default function UsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterEditionId, setFilterEditionId] = useState('');

  // Editions for filter
  const [editions, setEditions] = useState<Edition[]>([]);
  const [currentEdition, setCurrentEdition] = useState<EditionInfo | null>(null);

  // Actions menu
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<UserProfile | null>(null);

  const loadEditions = useCallback(async () => {
    try {
      const [eds, current] = await Promise.all([
        getEditions(),
        getCurrentEdition().catch(() => null),
      ]);
      setEditions(eds);
      setCurrentEdition(current);
      if (current) {
        setFilterEditionId(current.id);
      }
    } catch {
      // non-critical
    }
  }, []);

  const loadUsers = useCallback(async (p: number) => {
    setLoading(true);
    setError('');
    try {
      const result = await getFilteredUsers({
        search: search || undefined,
        role: (filterRole as UserRole) || undefined,
        editionId: filterEditionId || undefined,
        page: p,
        limit: LIMIT,
      });
      setUsers(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      setError(getApiError(err));
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, filterRole, filterEditionId]);

  useEffect(() => {
    loadEditions();
  }, [loadEditions]);

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      loadUsers(1);
    }
  };

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A', mb: 3 }}>
        Usuarios
      </Typography>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Buscar por nombre o email..."
          size="small"
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          sx={{ minWidth: 260, bgcolor: '#fff' }}
        />
        <FormControl size="small" sx={{ minWidth: 160, bgcolor: '#fff' }}>
          <InputLabel>Rol</InputLabel>
          <Select
            value={filterRole}
            label="Rol"
            onChange={e => setFilterRole(e.target.value)}
          >
            <MenuItem value="">Todos los roles</MenuItem>
            {ROLES.map(r => (
              <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff' }}>
          <InputLabel>Edición</InputLabel>
          <Select
            value={filterEditionId}
            label="Edición"
            onChange={e => setFilterEditionId(e.target.value)}
          >
            <MenuItem value="">Todas las ediciones</MenuItem>
            {editions.map(e => (
              <MenuItem key={e.id} value={e.id}>
                {e.name}{currentEdition?.id === e.id ? ' (Activa)' : ''}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined" sx={{ border: '1px solid #E2E8F0' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid #E2E8F0', py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Nombre</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Rol</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#64748B', fontSize: 12 }}>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4, color: '#64748B' }}>
                      No se encontraron usuarios
                    </TableCell>
                  </TableRow>
                )}
                {users.map(u => (
                  <TableRow
                    key={u.id}
                    sx={{ '& td': { borderBottom: '1px solid #E2E8F0', py: 1.8 } }}
                  >
                    <TableCell sx={{ fontWeight: 500, color: '#0F172A', fontSize: 13 }}>
                      {`${u.firstName} ${u.lastName}`}
                    </TableCell>
                    <TableCell sx={{ color: '#64748B', fontSize: 13 }}>{u.email}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {u.roles.length === 0 ? (
                          <Typography variant="caption" color="text.secondary">—</Typography>
                        ) : (
                          u.roles.map((roleObj: { role: { name: string } }) => {
                            const roleName = roleObj.role.name;
                            const cfg = ROLE_COLORS[roleName] ?? { bg: '#F1F5F9', color: '#475569' };
                            return (
                              <Chip
                                key={roleName}
                                label={ROLE_LABELS[roleName] ?? roleName}
                                size="small"
                                sx={{
                                  bgcolor: cfg.bg,
                                  color: cfg.color,
                                  fontWeight: 600,
                                  fontSize: 11,
                                }}
                              />
                            );
                          })
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outlined"
                        size="small"
                        sx={{
                          textTransform: 'none',
                          fontSize: 12,
                          fontWeight: 600,
                          color: '#6366F1',
                          borderColor: '#6366F1',
                          '&:hover': { borderColor: '#4F46E5', bgcolor: 'rgba(99,102,241,0.04)' },
                        }}
                        onClick={e => {
                          setMenuAnchor(e.currentTarget);
                          setMenuUser(u);
                        }}
                      >
                        Acciones
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 3 }}>
              <IconButton
                disabled={page <= 1}
                onClick={() => loadUsers(page - 1)}
              >
                <ChevronLeft />
              </IconButton>
              <Typography variant="body2" sx={{ color: '#64748B' }}>
                Página {page} de {totalPages} ({total} usuarios)
              </Typography>
              <IconButton
                disabled={page >= totalPages}
                onClick={() => loadUsers(page + 1)}
              >
                <ChevronRight />
              </IconButton>
            </Box>
          )}
        </>
      )}

      {/* Actions menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => { setMenuAnchor(null); setMenuUser(null); }}
      >
        <MenuItem disabled sx={{ fontSize: 13, color: '#64748B' }}>
          {menuUser ? `${menuUser.firstName} ${menuUser.lastName}` : 'Usuario'}
        </MenuItem>
        <MenuItem
          sx={{ fontSize: 13 }}
          onClick={() => { setMenuAnchor(null); setMenuUser(null); }}
        >
          Ver detalle
        </MenuItem>
        <MenuItem
          sx={{ fontSize: 13 }}
          onClick={() => { setMenuAnchor(null); setMenuUser(null); }}
        >
          Editar roles
        </MenuItem>
        <MenuItem
          sx={{ fontSize: 13, color: 'error.main' }}
          onClick={() => { setMenuAnchor(null); setMenuUser(null); }}
        >
          Desactivar
        </MenuItem>
      </Menu>
    </Box>
  );
}
