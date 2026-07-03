import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, TextField, Select, MenuItem, FormControl, InputLabel,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Alert,
} from '@mui/material';
import { ArrowBack, Add, Edit, Delete } from '@mui/icons-material';
import type { EditionDetail, EditionStatus, MilestoneSummary, UpdateEditionDto } from '../types/edition';
import type { Team, TeamStatus, CreateTeamDto, UpdateTeamDto as UpdateTeamDtoType } from '../types/team';
import type { Project, ProjectStatus, CreateProjectDto, UpdateProjectDto as UpdateProjectDtoType } from '../types/project';
import type { EditionParticipant, ParticipantStatus, CreateParticipantDto } from '../types/participant';
import type { EditionMentor, MentorStatus, CreateMentorDto } from '../types/mentor';
import { getEdition, updateEdition } from '../api/editions.service';
import { getTeams, getTeam, createTeam, updateTeam, deleteTeam, assignParticipant, removeParticipant, assignMentor, removeMentor } from '../api/teams.service';
import { getProjects, createProject, updateProject, deleteProject, assignProjectToTeam } from '../api/projects.service';
import { getParticipants, createParticipant, updateParticipant, deleteParticipant } from '../api/participants.service';
import { getMentors, createMentor, updateMentor, deleteMentor } from '../api/mentors.service';
import { getMilestones, createMilestone, updateMilestone, deleteMilestone } from '../api/milestones.service';
import { getUsers } from '../api/users.service';
import type { UserProfile } from '../types/user';
import { getOrganizations } from '../api/organizations.service';
import type { Organization } from '../types/organization';
import { getApiError } from '../api/auth.service';

const EDITION_STATUS_CFG: Record<EditionStatus, { label: string; bg: string; color: string }> = {
  PLANNED:  { label: 'Planificación', bg: '#FEF3C7', color: '#D97706' },
  OPEN:     { label: 'Convocatoria',  bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:   { label: 'Ejecución',     bg: '#EDE9FE', color: '#6D28D9' },
  CLOSING:  { label: 'Cerrando',      bg: '#FEF3C7', color: '#D97706' },
  FINISHED: { label: 'Finalizada',    bg: '#F1F5F9', color: '#475569' },
  ARCHIVED: { label: 'Archivada',     bg: '#F8FAFC', color: '#64748B' },
};

const TEAM_STATUS_CFG: Record<TeamStatus, { label: string; bg: string; color: string }> = {
  FORMING:     { label: 'Formándose',   bg: '#DBEAFE', color: '#1D4ED8' },
  ACTIVE:      { label: 'Activo',       bg: '#DCFCE7', color: '#16A34A' },
  WITH_ALERTS: { label: 'Con alertas',  bg: '#FEE2E2', color: '#DC2626' },
  FINISHED:    { label: 'Finalizado',   bg: '#F1F5F9', color: '#475569' },
};

const PROJECT_STATUS_CFG: Record<ProjectStatus, { label: string; bg: string; color: string }> = {
  AVAILABLE:      { label: 'Disponible',    bg: '#DBEAFE', color: '#1D4ED8' },
  ASSIGNED:       { label: 'Asignado',      bg: '#EDE9FE', color: '#6D28D9' },
  IN_DEVELOPMENT: { label: 'En desarrollo', bg: '#FEF3C7', color: '#D97706' },
  PRESENTED:      { label: 'Presentado',    bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:       { label: 'Finalizado',    bg: '#F1F5F9', color: '#475569' },
};

const PART_STATUS_CFG: Record<string, { label: string; bg: string; color: string }> = {
  REGISTERED:          { label: 'Registrado',             bg: '#DBEAFE', color: '#1D4ED8' },
  PENDING_VALIDATION:  { label: 'Pend. validación',      bg: '#FEF3C7', color: '#D97706' },
  APPROVED:            { label: 'Aprobado',               bg: '#DCFCE7', color: '#16A34A' },
  REJECTED:            { label: 'Rechazado',              bg: '#FEE2E2', color: '#DC2626' },
  ASSIGNED:            { label: 'Asignado',               bg: '#EDE9FE', color: '#6D28D9' },
  ACTIVE:              { label: 'Activo',                 bg: '#DCFCE7', color: '#16A34A' },
  FINISHED:            { label: 'Finalizado',             bg: '#F1F5F9', color: '#475569' },
};

const MENTOR_STATUS_CFG = PART_STATUS_CFG;

const MILESTONE_TYPE_CFG: Record<string, { label: string; bg: string; color: string }> = {
  REFERENCE:   { label: 'Hito',      bg: '#EDE9FE', color: '#6D28D9' },
  DELIVERABLE: { label: 'Entrega',   bg: '#DCFCE7', color: '#16A34A' },
};

const MILESTONE_STATUS_CFG: Record<string, { label: string; bg: string; color: string }> = {
  PENDING:   { label: 'Pendiente', bg: '#FEF3C7', color: '#D97706' },
  COMPLETED: { label: 'Completado', bg: '#DCFCE7', color: '#16A34A' },
};

function formatDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export default function EditionManagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);

  // Data
  const [edition, setEdition] = useState<EditionDetail | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [participants, setParticipants] = useState<EditionParticipant[]>([]);
  const [mentorsList, setMentorsList] = useState<EditionMentor[]>([]);
  const [milestones, setMilestones] = useState<MilestoneSummary[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);

  const fetchAll = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const [ed, ts, ps, parts, ments, mils, us, os] = await Promise.all([
        getEdition(id),
        getTeams(id),
        getProjects(id),
        getParticipants(),
        getMentors(),
        getMilestones(id),
        getUsers().catch(() => [] as UserProfile[]),
        getOrganizations().catch(() => [] as Organization[]),
      ]);
      setEdition(ed);
      setTeams(ts.filter(t => t.editionId === id));
      setProjects(ps.filter(p => p.editionId === id));
      setParticipants(parts.filter(p => p.editionId === id));
      setMentorsList(ments.filter(m => m.editionId === id));
      setMilestones(mils);
      setUsers(us);
      setOrgs(os);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ─── General tab ───
  const [editForm, setEditForm] = useState({ name: '', description: '', startDate: '', endDate: '' });
  const [editStatus, setEditStatus] = useState<EditionStatus | ''>('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (edition) {
      setEditForm({
        name: edition.name,
        description: edition.description ?? '',
        startDate: edition.startDate.slice(0, 10),
        endDate: edition.endDate.slice(0, 10),
      });
      setEditStatus(edition.status);
    }
  }, [edition]);

  const handleSaveEdition = async () => {
    if (!id || !editForm.name || !editForm.startDate || !editForm.endDate) return;
    setSaving(true);
    try {
      const dto: UpdateEditionDto = {
        name: editForm.name,
        description: editForm.description || undefined,
        startDate: editForm.startDate,
        endDate: editForm.endDate,
      };
      if (editStatus) dto.status = editStatus as EditionStatus;
      await updateEdition(id, dto);
      const ed = await getEdition(id);
      setEdition(ed);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setSaving(false);
    }
  };

  // ─── Equipos tab ───
  const [teamDialogOpen, setTeamDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [teamForm, setTeamForm] = useState({ name: '' });
  const [teamStatus, setTeamStatus] = useState<TeamStatus>('FORMING');
  const [teamSubmitting, setTeamSubmitting] = useState(false);
  const [deleteTeamTarget, setDeleteTeamTarget] = useState<Team | null>(null);

  // Team members dialog
  const [membersDialogTeam, setMembersDialogTeam] = useState<Team | null>(null);
  const [teamDetail, setTeamDetail] = useState<any>(null);
  const [teamDetailLoading, setTeamDetailLoading] = useState(false);
  const [addPartOpen, setAddPartOpen] = useState(false);
  const [addMentorOpen, setAddMentorOpen] = useState(false);

  const openCreateTeam = () => {
    setTeamForm({ name: '' });
    setTeamDialogOpen('create');
  };

  const openEditTeam = (t: Team) => {
    setEditingTeam(t);
    setTeamForm({ name: t.name });
    setTeamStatus(t.status);
    setTeamDialogOpen('edit');
  };

  const handleSubmitTeam = async () => {
    if (!teamForm.name) return;
    setTeamSubmitting(true);
    try {
      if (teamDialogOpen === 'create' && id) {
        const dto: CreateTeamDto = { name: teamForm.name, editionId: id };
        await createTeam(dto);
      } else if (teamDialogOpen === 'edit' && editingTeam) {
        const dto: UpdateTeamDtoType = { name: teamForm.name, status: teamStatus };
        await updateTeam(editingTeam.id, dto);
      }
      setTeamDialogOpen(null);
      setEditingTeam(null);
      const data = await getTeams(id);
      setTeams(data.filter(t => t.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setTeamSubmitting(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!deleteTeamTarget) return;
    try {
      await deleteTeam(deleteTeamTarget.id);
      setDeleteTeamTarget(null);
      const data = await getTeams(id);
      setTeams(data.filter(t => t.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const openMembersDialog = async (t: Team) => {
    setMembersDialogTeam(t);
    setTeamDetailLoading(true);
    try {
      const detail = await getTeam(t.id);
      setTeamDetail(detail);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setTeamDetailLoading(false);
    }
  };

  const handleAddParticipantToTeam = async (participantId: string) => {
    if (!membersDialogTeam) return;
    try {
      await assignParticipant({ teamId: membersDialogTeam.id, participantId });
      setAddPartOpen(false);
      const detail = await getTeam(membersDialogTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleRemoveParticipantFromTeam = async (participantId: string) => {
    if (!membersDialogTeam) return;
    try {
      await removeParticipant({ teamId: membersDialogTeam.id, participantId });
      const detail = await getTeam(membersDialogTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleAddMentorToTeam = async (mentorId: string) => {
    if (!membersDialogTeam) return;
    try {
      await assignMentor({ teamId: membersDialogTeam.id, mentorId });
      setAddMentorOpen(false);
      const detail = await getTeam(membersDialogTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleRemoveMentorFromTeam = async (mentorId: string) => {
    if (!membersDialogTeam) return;
    try {
      await removeMentor({ teamId: membersDialogTeam.id, mentorId });
      const detail = await getTeam(membersDialogTeam.id);
      setTeamDetail(detail);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const assignedParticipantIds = new Set(teamDetail?.participants?.map((p: any) => p.participant.id) ?? []);
  const unassignedParticipants = participants.filter(p => !assignedParticipantIds.has(p.id));

  const assignedMentorIds = new Set(teamDetail?.mentors?.map((m: any) => m.mentor.id) ?? []);
  const unassignedMentors = mentorsList.filter(m => !assignedMentorIds.has(m.id));

  // ─── Proyectos tab ───
  const [projDialogOpen, setProjDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projForm, setProjForm] = useState({ title: '', description: '' });
  const [projStatus, setProjStatus] = useState<ProjectStatus>('AVAILABLE');
  const [projSubmitting, setProjSubmitting] = useState(false);
  const [deleteProjTarget, setDeleteProjTarget] = useState<Project | null>(null);
  const [assignDialogProj, setAssignDialogProj] = useState<Project | null>(null);
  const [assignTeamId, setAssignTeamId] = useState('');

  const openCreateProj = () => {
    setProjForm({ title: '', description: '' });
    setProjDialogOpen('create');
  };

  const openEditProj = (p: Project) => {
    setEditingProject(p);
    setProjForm({ title: p.title, description: p.description ?? '' });
    setProjStatus(p.status);
    setProjDialogOpen('edit');
  };

  const handleSubmitProj = async () => {
    if (!projForm.title) return;
    setProjSubmitting(true);
    try {
      if (projDialogOpen === 'create' && id) {
        const dto: CreateProjectDto = { title: projForm.title, description: projForm.description || undefined, editionId: id };
        await createProject(dto);
      } else if (projDialogOpen === 'edit' && editingProject) {
        const dto: UpdateProjectDtoType = { title: projForm.title, description: projForm.description || undefined, status: projStatus };
        await updateProject(editingProject.id, dto);
      }
      setProjDialogOpen(null);
      setEditingProject(null);
      const data = await getProjects(id);
      setProjects(data.filter(p => p.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setProjSubmitting(false);
    }
  };

  const handleDeleteProj = async () => {
    if (!deleteProjTarget) return;
    try {
      await deleteProject(deleteProjTarget.id);
      setDeleteProjTarget(null);
      const data = await getProjects(id);
      setProjects(data.filter(p => p.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleAssignProj = async () => {
    if (!assignDialogProj || !assignTeamId) return;
    try {
      await assignProjectToTeam(assignDialogProj.id, assignTeamId);
      setAssignDialogProj(null);
      setAssignTeamId('');
      const [pr, te] = await Promise.all([getProjects(id), getTeams(id)]);
      setProjects(pr.filter(p => p.editionId === id));
      setTeams(te.filter(t => t.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  // ─── Participantes tab ───
  const [partDialogOpen, setPartDialogOpen] = useState(false);
  const [partUserId, setPartUserId] = useState('');
  const [partOrgId, setPartOrgId] = useState('');
  const [partSubmitting, setPartSubmitting] = useState(false);
  const [deletePartTarget, setDeletePartTarget] = useState<EditionParticipant | null>(null);
  const [editPartTarget, setEditPartTarget] = useState<EditionParticipant | null>(null);
  const [editPartStatus, setEditPartStatus] = useState<ParticipantStatus>('REGISTERED');

  const handleCreateParticipant = async () => {
    if (!id || !partUserId) return;
    setPartSubmitting(true);
    try {
      const dto: CreateParticipantDto = { editionId: id, userId: partUserId };
      if (partOrgId) dto.organizationId = partOrgId;
      await createParticipant(dto);
      setPartDialogOpen(false);
      setPartUserId('');
      setPartOrgId('');
      const data = await getParticipants();
      setParticipants(data.filter(p => p.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setPartSubmitting(false);
    }
  };

  const handleUpdateParticipantStatus = async () => {
    if (!editPartTarget) return;
    try {
      await updateParticipant(editPartTarget.id, { status: editPartStatus });
      setEditPartTarget(null);
      const data = await getParticipants();
      setParticipants(data.filter(p => p.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleDeleteParticipant = async () => {
    if (!deletePartTarget) return;
    try {
      await deleteParticipant(deletePartTarget.id);
      setDeletePartTarget(null);
      const data = await getParticipants();
      setParticipants(data.filter(p => p.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  // ─── Mentores tab ───
  const [mentorDialogOpen, setMentorDialogOpen] = useState(false);
  const [mentorUserId, setMentorUserId] = useState('');
  const [mentorOrgId, setMentorOrgId] = useState('');
  const [mentorSubmitting, setMentorSubmitting] = useState(false);
  const [deleteMentorTarget, setDeleteMentorTarget] = useState<EditionMentor | null>(null);
  const [editMentorTarget, setEditMentorTarget] = useState<EditionMentor | null>(null);
  const [editMentorStatus, setEditMentorStatus] = useState<MentorStatus>('REGISTERED');

  const handleCreateMentor = async () => {
    if (!id || !mentorUserId) return;
    setMentorSubmitting(true);
    try {
      const dto: CreateMentorDto = { editionId: id, userId: mentorUserId };
      if (mentorOrgId) dto.organizationId = mentorOrgId;
      await createMentor(dto);
      setMentorDialogOpen(false);
      setMentorUserId('');
      setMentorOrgId('');
      const data = await getMentors();
      setMentorsList(data.filter(m => m.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setMentorSubmitting(false);
    }
  };

  const handleUpdateMentorStatus = async () => {
    if (!editMentorTarget) return;
    try {
      await updateMentor(editMentorTarget.id, { status: editMentorStatus });
      setEditMentorTarget(null);
      const data = await getMentors();
      setMentorsList(data.filter(m => m.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  const handleDeleteMentor = async () => {
    if (!deleteMentorTarget) return;
    try {
      await deleteMentor(deleteMentorTarget.id);
      setDeleteMentorTarget(null);
      const data = await getMentors();
      setMentorsList(data.filter(m => m.editionId === id));
    } catch (e) {
      setError(getApiError(e));
    }
  };

  // ─── Hitos tab ───
  const [milDialogOpen, setMilDialogOpen] = useState<'create' | 'edit' | null>(null);
  const [editingMil, setEditingMil] = useState<MilestoneSummary | null>(null);
  const [milForm, setMilForm] = useState({ name: '', description: '', date: '', type: 'REFERENCE' });
  const [milStatus, setMilStatus] = useState<'PENDING' | 'COMPLETED'>('PENDING');
  const [milSubmitting, setMilSubmitting] = useState(false);
  const [deleteMilTarget, setDeleteMilTarget] = useState<MilestoneSummary | null>(null);

  const openCreateMil = () => {
    setMilForm({ name: '', description: '', date: '', type: 'REFERENCE' });
    setMilDialogOpen('create');
  };

  const openEditMil = (m: MilestoneSummary) => {
    setEditingMil(m);
    setMilForm({ name: m.name, description: m.description ?? '', date: m.date.slice(0, 10), type: m.type });
    setMilStatus(m.status as 'PENDING' | 'COMPLETED');
    setMilDialogOpen('edit');
  };

  const handleSubmitMil = async () => {
    if (!milForm.name || !milForm.date) return;
    setMilSubmitting(true);
    try {
      if (milDialogOpen === 'create' && id) {
        await createMilestone({ name: milForm.name, description: milForm.description || undefined, date: milForm.date, type: milForm.type as 'REFERENCE' | 'DELIVERABLE', editionId: id });
      } else if (milDialogOpen === 'edit' && editingMil) {
        await updateMilestone(editingMil.id, { name: milForm.name, description: milForm.description || undefined, date: milForm.date, type: milForm.type as 'REFERENCE' | 'DELIVERABLE', status: milStatus });
      }
      setMilDialogOpen(null);
      setEditingMil(null);
      const data = await getMilestones(id);
      setMilestones(data);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setMilSubmitting(false);
    }
  };

  const handleDeleteMil = async () => {
    if (!deleteMilTarget) return;
    try {
      await deleteMilestone(deleteMilTarget.id);
      setDeleteMilTarget(null);
      const data = await getMilestones(id);
      setMilestones(data);
    } catch (e) {
      setError(getApiError(e));
    }
  };

  // ─── Render ───
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!edition) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">Edición no encontrada</Typography>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/ediciones')} sx={{ mt: 2 }}>Volver</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <IconButton onClick={() => navigate('/ediciones')}><ArrowBack /></IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>
          {edition.name}
        </Typography>
        <Chip
          label={EDITION_STATUS_CFG[edition.status].label}
          size="small"
          sx={{ bgcolor: EDITION_STATUS_CFG[edition.status].bg, color: EDITION_STATUS_CFG[edition.status].color, fontWeight: 600 }}
        />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}>
        <Tab label="General" />
        <Tab label={`Equipos (${teams.length})`} />
        <Tab label={`Proyectos (${projects.length})`} />
        <Tab label={`Participantes (${participants.length})`} />
        <Tab label={`Mentores (${mentorsList.length})`} />
        <Tab label={`Hitos (${milestones.length})`} />
      </Tabs>

      {/* ─── TAB 0: General ─── */}
      {tab === 0 && (
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
            <TextField label="Nombre" fullWidth value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
            <TextField label="Descripción" fullWidth multiline rows={3} value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
            <TextField label="Fecha inicio" type="date" fullWidth slotProps={{ inputLabel: { shrink: true } }} value={editForm.startDate} onChange={e => setEditForm(f => ({ ...f, startDate: e.target.value }))} />
            <TextField label="Fecha fin" type="date" fullWidth slotProps={{ inputLabel: { shrink: true } }} value={editForm.endDate} onChange={e => setEditForm(f => ({ ...f, endDate: e.target.value }))} />
            <FormControl fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select value={editStatus} label="Estado" onChange={e => setEditStatus(e.target.value as EditionStatus)}>
                {(Object.entries(EDITION_STATUS_CFG) as [EditionStatus, typeof EDITION_STATUS_CFG[EditionStatus]][]).map(([key, cfg]) => (
                  <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button variant="contained" onClick={handleSaveEdition} disabled={saving || !editForm.name} sx={{ bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' }, alignSelf: 'flex-start' }}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </Box>
        </Paper>
      )}

      {/* ─── TAB 1: Equipos ─── */}
      {tab === 1 && (
        <Box>
          <Button variant="contained" startIcon={<Add />} onClick={openCreateTeam} sx={{ mb: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            Crear equipo
          </Button>
          {teams.length === 0 ? (
            <Typography color="text.secondary">Sin equipos</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Participantes</TableCell>
                    <TableCell>Mentores</TableCell>
                    <TableCell>Proyecto</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {teams.map(t => (
                    <TableRow key={t.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{t.name}</TableCell>
                      <TableCell>
                        <Chip
                          label={TEAM_STATUS_CFG[t.status]?.label ?? t.status}
                          size="small"
                          sx={{ bgcolor: TEAM_STATUS_CFG[t.status]?.bg ?? '#F1F5F9', color: TEAM_STATUS_CFG[t.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{t.participantCount ?? '-'}</TableCell>
                      <TableCell>{t.mentorCount ?? '-'}</TableCell>
                      <TableCell>{t.project?.title ?? '—'}</TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openMembersDialog(t)}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => openEditTeam(t)}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setDeleteTeamTarget(t)}><Delete fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* ─── TAB 2: Proyectos ─── */}
      {tab === 2 && (
        <Box>
          <Button variant="contained" startIcon={<Add />} onClick={openCreateProj} sx={{ mb: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            Crear proyecto
          </Button>
          {projects.length === 0 ? (
            <Typography color="text.secondary">Sin proyectos</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Título</TableCell>
                    <TableCell>Descripción</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Equipo</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projects.map(p => (
                    <TableRow key={p.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{p.title}</TableCell>
                      <TableCell>{p.description ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={PROJECT_STATUS_CFG[p.status]?.label ?? p.status}
                          size="small"
                          sx={{ bgcolor: PROJECT_STATUS_CFG[p.status]?.bg ?? '#F1F5F9', color: PROJECT_STATUS_CFG[p.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>{p.team?.name ?? '—'}</TableCell>
                      <TableCell>
                        {!p.team && <Button size="small" onClick={() => { setAssignDialogProj(p); setAssignTeamId(''); }}>Asignar</Button>}
                        <IconButton size="small" onClick={() => openEditProj(p)}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setDeleteProjTarget(p)}><Delete fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* ─── TAB 3: Participantes ─── */}
      {tab === 3 && (
        <Box>
          <Button variant="contained" startIcon={<Add />} onClick={() => { setPartUserId(''); setPartOrgId(''); setPartDialogOpen(true); }} sx={{ mb: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            Agregar participante
          </Button>
          {participants.length === 0 ? (
            <Typography color="text.secondary">Sin participantes</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Organización</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {participants.map(p => (
                    <TableRow key={p.id}>
                      <TableCell>{p.user ? `${p.user.firstName} ${p.user.lastName}` : '—'}</TableCell>
                      <TableCell>{p.user?.email ?? '—'}</TableCell>
                      <TableCell>{p.organization?.name ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={PART_STATUS_CFG[p.status]?.label ?? p.status}
                          size="small"
                          sx={{ bgcolor: PART_STATUS_CFG[p.status]?.bg ?? '#F1F5F9', color: PART_STATUS_CFG[p.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => { setEditPartTarget(p); setEditPartStatus(p.status); }}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setDeletePartTarget(p)}><Delete fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* ─── TAB 4: Mentores ─── */}
      {tab === 4 && (
        <Box>
          <Button variant="contained" startIcon={<Add />} onClick={() => { setMentorUserId(''); setMentorOrgId(''); setMentorDialogOpen(true); }} sx={{ mb: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            Agregar mentor
          </Button>
          {mentorsList.length === 0 ? (
            <Typography color="text.secondary">Sin mentores</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Organización</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mentorsList.map(m => (
                    <TableRow key={m.id}>
                      <TableCell>{m.user ? `${m.user.firstName} ${m.user.lastName}` : '—'}</TableCell>
                      <TableCell>{m.user?.email ?? '—'}</TableCell>
                      <TableCell>{m.organization?.name ?? '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={MENTOR_STATUS_CFG[m.status]?.label ?? m.status}
                          size="small"
                          sx={{ bgcolor: MENTOR_STATUS_CFG[m.status]?.bg ?? '#F1F5F9', color: MENTOR_STATUS_CFG[m.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => { setEditMentorTarget(m); setEditMentorStatus(m.status); }}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setDeleteMentorTarget(m)}><Delete fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* ─── TAB 5: Hitos ─── */}
      {tab === 5 && (
        <Box>
          <Button variant="contained" startIcon={<Add />} onClick={openCreateMil} sx={{ mb: 2, bgcolor: '#6366F1', '&:hover': { bgcolor: '#4F46E5' } }}>
            Crear hito
          </Button>
          {milestones.length === 0 ? (
            <Typography color="text.secondary">Sin hitos</Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {milestones.map(m => (
                    <TableRow key={m.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{m.name}</TableCell>
                      <TableCell>{formatDate(m.date)}</TableCell>
                      <TableCell>
                        <Chip
                          label={MILESTONE_TYPE_CFG[m.type]?.label ?? m.type}
                          size="small"
                          sx={{ bgcolor: MILESTONE_TYPE_CFG[m.type]?.bg ?? '#F1F5F9', color: MILESTONE_TYPE_CFG[m.type]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={MILESTONE_STATUS_CFG[m.status]?.label ?? m.status}
                          size="small"
                          sx={{ bgcolor: MILESTONE_STATUS_CFG[m.status]?.bg ?? '#F1F5F9', color: MILESTONE_STATUS_CFG[m.status]?.color ?? '#475569', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton size="small" onClick={() => openEditMil(m)}><Edit fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setDeleteMilTarget(m)}><Delete fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* ─── DIALOGS ─── */}

      {/* Create/Edit Team */}
      <Dialog open={teamDialogOpen !== null} onClose={() => { setTeamDialogOpen(null); setEditingTeam(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{teamDialogOpen === 'create' ? 'Crear equipo' : 'Editar equipo'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Nombre" fullWidth value={teamForm.name} onChange={e => setTeamForm(f => ({ ...f, name: e.target.value }))} />
            {teamDialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select value={teamStatus} label="Estado" onChange={e => setTeamStatus(e.target.value as TeamStatus)}>
                  {(Object.entries(TEAM_STATUS_CFG) as [TeamStatus, typeof TEAM_STATUS_CFG[TeamStatus]][]).map(([key, cfg]) => (
                    <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setTeamDialogOpen(null); setEditingTeam(null); }}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitTeam} disabled={teamSubmitting || !teamForm.name}>
            {teamSubmitting ? 'Guardando...' : teamDialogOpen === 'create' ? 'Crear' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Team */}
      <Dialog open={!!deleteTeamTarget} onClose={() => setDeleteTeamTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar equipo</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar <strong>{deleteTeamTarget?.name}</strong>? Esta acción no se puede deshacer.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTeamTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteTeam}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      {/* Team Members Dialog */}
      <Dialog open={!!membersDialogTeam} onClose={() => { setMembersDialogTeam(null); setTeamDetail(null); }} maxWidth="md" fullWidth>
        <DialogTitle>{membersDialogTeam?.name} — Miembros</DialogTitle>
        <DialogContent>
          {teamDetailLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
          ) : teamDetail ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Participantes</Typography>
                  <Button size="small" onClick={() => setAddPartOpen(true)}>Agregar</Button>
                </Box>
                {teamDetail.participants?.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">Sin participantes asignados</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Acción</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {teamDetail.participants?.map((tp: any) => (
                        <TableRow key={tp.id}>
                          <TableCell>{tp.participant.user.firstName} {tp.participant.user.lastName}</TableCell>
                          <TableCell>{tp.participant.user.email}</TableCell>
                          <TableCell>
                            <Button size="small" color="error" onClick={() => handleRemoveParticipantFromTeam(tp.participant.id)}>Quitar</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Mentores</Typography>
                  <Button size="small" onClick={() => setAddMentorOpen(true)}>Agregar</Button>
                </Box>
                {teamDetail.mentors?.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">Sin mentores asignados</Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Nombre</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Acción</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {teamDetail.mentors?.map((tm: any) => (
                        <TableRow key={tm.id}>
                          <TableCell>{tm.mentor.user.firstName} {tm.mentor.user.lastName}</TableCell>
                          <TableCell>{tm.mentor.user.email}</TableCell>
                          <TableCell>
                            <Button size="small" color="error" onClick={() => handleRemoveMentorFromTeam(tm.mentor.id)}>Quitar</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setMembersDialogTeam(null); setTeamDetail(null); }}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Add Participant to Team */}
      <Dialog open={addPartOpen} onClose={() => setAddPartOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar participante al equipo</DialogTitle>
        <DialogContent>
          {unassignedParticipants.length === 0 ? (
            <Typography color="text.secondary">No hay participantes disponibles para asignar</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedParticipants.map(p => (
                <Button key={p.id} variant="outlined" sx={{ justifyContent: 'flex-start', textTransform: 'none' }} onClick={() => handleAddParticipantToTeam(p.id)}>
                  {p.user ? `${p.user.firstName} ${p.user.lastName} (${p.user.email})` : p.id}
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddPartOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* Add Mentor to Team */}
      <Dialog open={addMentorOpen} onClose={() => setAddMentorOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar mentor al equipo</DialogTitle>
        <DialogContent>
          {unassignedMentors.length === 0 ? (
            <Typography color="text.secondary">No hay mentores disponibles para asignar</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, pt: 1 }}>
              {unassignedMentors.map(m => (
                <Button key={m.id} variant="outlined" sx={{ justifyContent: 'flex-start', textTransform: 'none' }} onClick={() => handleAddMentorToTeam(m.id)}>
                  {m.user ? `${m.user.firstName} ${m.user.lastName} (${m.user.email})` : m.id}
                </Button>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddMentorOpen(false)}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {/* Create/Edit Project */}
      <Dialog open={projDialogOpen !== null} onClose={() => { setProjDialogOpen(null); setEditingProject(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{projDialogOpen === 'create' ? 'Crear proyecto' : 'Editar proyecto'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Título" fullWidth value={projForm.title} onChange={e => setProjForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Descripción" fullWidth multiline rows={3} value={projForm.description} onChange={e => setProjForm(f => ({ ...f, description: e.target.value }))} />
            {projDialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select value={projStatus} label="Estado" onChange={e => setProjStatus(e.target.value as ProjectStatus)}>
                  {(Object.entries(PROJECT_STATUS_CFG) as [ProjectStatus, typeof PROJECT_STATUS_CFG[ProjectStatus]][]).map(([key, cfg]) => (
                    <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setProjDialogOpen(null); setEditingProject(null); }}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitProj} disabled={projSubmitting || !projForm.title}>
            {projSubmitting ? 'Guardando...' : projDialogOpen === 'create' ? 'Crear' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Project to Team */}
      <Dialog open={!!assignDialogProj} onClose={() => setAssignDialogProj(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Asignar proyecto a equipo</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Equipo</InputLabel>
            <Select value={assignTeamId} label="Equipo" onChange={e => setAssignTeamId(e.target.value)}>
              {teams.filter(t => !t.projectId).map(t => (
                <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogProj(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleAssignProj} disabled={!assignTeamId}>Asignar</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Project */}
      <Dialog open={!!deleteProjTarget} onClose={() => setDeleteProjTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar proyecto</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar <strong>{deleteProjTarget?.title}</strong>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteProjTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteProj}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      {/* Add Participant to Edition */}
      <Dialog open={partDialogOpen} onClose={() => setPartDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar participante a la edición</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Usuario</InputLabel>
              <Select value={partUserId} label="Usuario" onChange={e => setPartUserId(e.target.value)}>
                {users.filter(u => !participants.some(p => p.userId === u.id)).map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Organización (opcional)</InputLabel>
              <Select value={partOrgId} label="Organización (opcional)" onChange={e => setPartOrgId(e.target.value)}>
                <MenuItem value="">Sin organización</MenuItem>
                {orgs.map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPartDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreateParticipant} disabled={partSubmitting || !partUserId}>
            {partSubmitting ? 'Agregando...' : 'Agregar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Participant Status */}
      <Dialog open={!!editPartTarget} onClose={() => setEditPartTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Cambiar estado del participante</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Estado</InputLabel>
            <Select value={editPartStatus} label="Estado" onChange={e => setEditPartStatus(e.target.value as ParticipantStatus)}>
              {(Object.entries(PART_STATUS_CFG) as [string, typeof PART_STATUS_CFG[string]][]).map(([key, cfg]) => (
                <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditPartTarget(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleUpdateParticipantStatus}>Guardar</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Participant */}
      <Dialog open={!!deletePartTarget} onClose={() => setDeletePartTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar participante</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar a <strong>{deletePartTarget?.user ? `${deletePartTarget.user.firstName} ${deletePartTarget.user.lastName}` : 'este participante'}</strong> de la edición?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeletePartTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteParticipant}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      {/* Add Mentor to Edition */}
      <Dialog open={mentorDialogOpen} onClose={() => setMentorDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar mentor a la edición</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Usuario</InputLabel>
              <Select value={mentorUserId} label="Usuario" onChange={e => setMentorUserId(e.target.value)}>
                {users.filter(u => !mentorsList.some(m => m.userId === u.id)).map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Organización (opcional)</InputLabel>
              <Select value={mentorOrgId} label="Organización (opcional)" onChange={e => setMentorOrgId(e.target.value)}>
                <MenuItem value="">Sin organización</MenuItem>
                {orgs.map(o => (
                  <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMentorDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleCreateMentor} disabled={mentorSubmitting || !mentorUserId}>
            {mentorSubmitting ? 'Agregando...' : 'Agregar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Mentor Status */}
      <Dialog open={!!editMentorTarget} onClose={() => setEditMentorTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Cambiar estado del mentor</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Estado</InputLabel>
            <Select value={editMentorStatus} label="Estado" onChange={e => setEditMentorStatus(e.target.value as MentorStatus)}>
              {(Object.entries(MENTOR_STATUS_CFG) as [string, typeof MENTOR_STATUS_CFG[string]][]).map(([key, cfg]) => (
                <MenuItem key={key} value={key}>{cfg.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditMentorTarget(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleUpdateMentorStatus}>Guardar</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Mentor */}
      <Dialog open={!!deleteMentorTarget} onClose={() => setDeleteMentorTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar mentor</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar a <strong>{deleteMentorTarget?.user ? `${deleteMentorTarget.user.firstName} ${deleteMentorTarget.user.lastName}` : 'este mentor'}</strong> de la edición?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteMentorTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteMentor}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      {/* Create/Edit Milestone */}
      <Dialog open={milDialogOpen !== null} onClose={() => { setMilDialogOpen(null); setEditingMil(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{milDialogOpen === 'create' ? 'Crear hito' : 'Editar hito'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Nombre" fullWidth value={milForm.name} onChange={e => setMilForm(f => ({ ...f, name: e.target.value }))} />
            <TextField label="Descripción" fullWidth multiline rows={2} value={milForm.description} onChange={e => setMilForm(f => ({ ...f, description: e.target.value }))} />
            <TextField label="Fecha" type="date" fullWidth slotProps={{ inputLabel: { shrink: true } }} value={milForm.date} onChange={e => setMilForm(f => ({ ...f, date: e.target.value }))} />
            <FormControl fullWidth>
              <InputLabel>Tipo</InputLabel>
              <Select value={milForm.type} label="Tipo" onChange={e => setMilForm(f => ({ ...f, type: e.target.value }))}>
                <MenuItem value="REFERENCE">Hito</MenuItem>
                <MenuItem value="DELIVERABLE">Entrega</MenuItem>
              </Select>
            </FormControl>
            {milDialogOpen === 'edit' && (
              <FormControl fullWidth>
                <InputLabel>Estado</InputLabel>
                <Select value={milStatus} label="Estado" onChange={e => setMilStatus(e.target.value as 'PENDING' | 'COMPLETED')}>
                  <MenuItem value="PENDING">Pendiente</MenuItem>
                  <MenuItem value="COMPLETED">Completado</MenuItem>
                </Select>
              </FormControl>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setMilDialogOpen(null); setEditingMil(null); }}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitMil} disabled={milSubmitting || !milForm.name || !milForm.date}>
            {milSubmitting ? 'Guardando...' : milDialogOpen === 'create' ? 'Crear' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Milestone */}
      <Dialog open={!!deleteMilTarget} onClose={() => setDeleteMilTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar hito</DialogTitle>
        <DialogContent>
          <Typography>¿Eliminar <strong>{deleteMilTarget?.name}</strong>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteMilTarget(null)}>Cancelar</Button>
          <Button variant="contained" color="error" onClick={handleDeleteMil}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
