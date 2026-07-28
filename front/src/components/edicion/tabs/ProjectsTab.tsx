import { useState } from 'react';
import {
  Box, Paper, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Alert,
} from '@mui/material';
import { Add, Edit, Delete, Link as LinkIcon } from '@mui/icons-material';
import type { Project, ProjectStatus, CreateProjectDto, UpdateProjectDto } from '../../../types/project';
import type { Team } from '../../../types/team';

const PROJECT_STATUS_CFG: Record<ProjectStatus, { label: string; bg: string; color: string }> = {
  AVAILABLE:      { label: 'Disponible',    bg: '#DBEAFE', color: '#1D4ED8' },
  ASSIGNED:       { label: 'Asignado',      bg: '#EDE9FE', color: '#6D28D9' },
  IN_DEVELOPMENT: { label: 'En desarrollo', bg: '#FEF3C7', color: '#D97706' },
  PRESENTED:      { label: 'Presentado',    bg: '#DBEAFE', color: '#1D4ED8' },
  FINISHED:       { label: 'Finalizado',    bg: '#F1F5F9', color: '#475569' },
  REJECTED:       { label: 'Desaprobado',   bg: '#FEE2E2', color: '#DC2626' },
};

const PROJECT_ALLOWED_TRANSITIONS: Record<ProjectStatus, ProjectStatus[]> = {
  AVAILABLE:      ['ASSIGNED'],
  ASSIGNED:       ['AVAILABLE', 'IN_DEVELOPMENT'],
  IN_DEVELOPMENT: ['PRESENTED'],
  PRESENTED:      ['FINISHED', 'REJECTED'],
  FINISHED:       [],
  REJECTED:       [],
};

interface ProjectsTabProps {
  editionId: string;
  projects: Project[];
  teams: Team[];
  isReadOnly: boolean;
  canManage: boolean;
  canAssignToTeam: boolean;
  onCreateProject: (dto: CreateProjectDto) => Promise<void>;
  onUpdateProject: (id: string, dto: UpdateProjectDto) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onAssignToTeam: (projectId: string, teamId: string) => Promise<void>;
}

export default function ProjectsTab({
  editionId,
  projects,
  teams,
  isReadOnly,
  canManage,
  canAssignToTeam,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onAssignToTeam,
}: ProjectsTabProps) {
  const [dialogOpen, setDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState({ title: '', description: '' });
  const [status, setStatus] = useState<ProjectStatus>('AVAILABLE');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [assignTarget, setAssignTarget] = useState<Project | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState('');

  const openCreate = () => {
    setForm({ title: '', description: '' });
    setDialogOpen('create');
  };

  const openEdit = (p: Project) => {
    setEditingProject(p);
    setForm({ title: p.title, description: p.description ?? '' });
    setStatus(p.status);
    setDialogOpen('edit');
  };

  const handleSubmit = async () => {
    if (!form.title) return;
    setSubmitting(true);
    try {
      if (dialogOpen === 'create') {
        await onCreateProject({ title: form.title, description: form.description || undefined, editionId });
      } else if (dialogOpen === 'edit' && editingProject) {
        await onUpdateProject(editingProject.id, { title: form.title, description: form.description || undefined, status });
      }
      setDialogOpen(null);
      setEditingProject(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await onDeleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch (e) {
      // handled above
    }
  };

  const handleAssign = async () => {
    if (!assignTarget || !selectedTeamId) return;
    try {
      await onAssignToTeam(assignTarget.id, selectedTeamId);
      setAssignTarget(null);
      setSelectedTeamId('');
    } catch (e) {
      // handled
    }
  };

  return (
    <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid #E2E8F0', bgcolor: '#FFFFFF' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Proyectos de la Edición
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Proyectos posibles que estarán disponibles para los equipos de esta edición.
          </Typography>
        </Box>
        {canManage && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreate}
            sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}
          >
            Nuevo Proyecto
          </Button>
        )}
      </Box>

      {projects.length === 0 ? (
        <Alert severity="info">
          No hay proyectos registrados aún para esta edición.
        </Alert>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#F8FAFC' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Título</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Descripción</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Equipo Asignado</TableCell>
                {(!isReadOnly || canManage || canAssignToTeam) && (
                  <TableCell sx={{ fontWeight: 700 }}>Acciones</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map(p => {
                const cfg = PROJECT_STATUS_CFG[p.status] ?? PROJECT_STATUS_CFG.AVAILABLE;
                return (
                  <TableRow key={p.id}>
                    <TableCell sx={{ fontWeight: 600 }}>{p.title}</TableCell>
                    <TableCell sx={{ color: '#475569', maxWidth: 300 }}>
                      {p.description || '—'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={cfg.label}
                        size="small"
                        sx={{ bgcolor: cfg.bg, color: cfg.color, fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>{p.team?.name ?? 'Sin asignar'}</TableCell>
                    {(!isReadOnly || canManage || canAssignToTeam) && (
                      <TableCell>
                        {canAssignToTeam && !p.team && (
                          <Button
                            size="small"
                            startIcon={<LinkIcon fontSize="small" />}
                            onClick={() => { setAssignTarget(p); setSelectedTeamId(''); }}
                            sx={{ textTransform: 'none', mr: 1 }}
                          >
                            Asignar a equipo
                          </Button>
                        )}
                        {canManage && (
                          <>
                            <IconButton size="small" onClick={() => openEdit(p)}>
                              <Edit fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(p)}>
                              <Delete fontSize="small" />
                            </IconButton>
                          </>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialogo Crear/Editar */}
      <Dialog open={dialogOpen !== null} onClose={() => setDialogOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{dialogOpen === 'create' ? 'Nuevo Proyecto' : 'Editar Proyecto'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Título del Proyecto"
              fullWidth
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
            <TextField
              label="Descripción"
              fullWidth
              multiline
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
            {dialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={status}
                  label="Estado"
                  onChange={e => setStatus(e.target.value as ProjectStatus)}
                >
                  {(editingProject ? PROJECT_ALLOWED_TRANSITIONS[editingProject.status] ?? [] : Object.keys(PROJECT_STATUS_CFG) as ProjectStatus[]).map(key => (
                    <MenuItem key={key} value={key}>{PROJECT_STATUS_CFG[key].label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={submitting || !form.title}>
            {submitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Asignar a Equipo */}
      <Dialog open={!!assignTarget} onClose={() => setAssignTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Asignar Proyecto a Equipo</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, pt: 1 }}>
            Asignar el proyecto <strong>{assignTarget?.title}</strong> a uno de los equipos de esta edición:
          </Typography>
          <FormControl fullWidth>
            <InputLabel>Seleccionar Equipo</InputLabel>
            <Select
              value={selectedTeamId}
              label="Seleccionar Equipo"
              onChange={e => setSelectedTeamId(e.target.value)}
            >
              {teams.map(t => (
                <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignTarget(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleAssign} disabled={!selectedTeamId}>
            Asignar Proyecto
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialogo Eliminar */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar Proyecto</DialogTitle>
        <DialogContent>
          <Typography>¿Estás seguro de eliminar el proyecto <strong>{deleteTarget?.title}</strong>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
