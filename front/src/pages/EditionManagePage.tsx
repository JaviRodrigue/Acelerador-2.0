import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Tabs, Tab, IconButton, CircularProgress, Alert,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import type { EditionDetail, EditionStatus, UpdateEditionDto, MilestoneSummary } from '../types/edition';
import type { Team, TeamDetail, CreateTeamDto, UpdateTeamDto as UpdateTeamDtoType } from '../types/team';
import type { Project, CreateProjectDto, UpdateProjectDto as UpdateProjectDtoType } from '../types/project';
import type { EditionParticipant, CreateParticipantDto, UpdateParticipantDto } from '../types/participant';
import type { EditionMentor, UpdateMentorDto } from '../types/mentor';
import type { UserProfile } from '../types/user';
import type { Organization } from '../types/organization';

import { getEdition, updateEdition, updateEditionStatus } from '../api/editions.service';
import {
  getTeams, getTeam, createTeam, updateTeam, deleteTeam,
  assignParticipant, removeParticipant, assignMentor, removeMentor,
} from '../api/teams.service';
import {
  getProjects, createProject, updateProject, deleteProject, assignProjectToTeam,
} from '../api/projects.service';
import {
  getParticipants, createParticipant, updateParticipant, deleteParticipant, updateParticipantStatus
} from '../api/participants.service';
import { getMentors, createMentor, updateMentor, deleteMentor, updateMentorStatus } from '../api/mentors.service';
import { getMilestones } from '../api/milestones.service';
import { getUsers } from '../api/users.service';
import { getAllOrganizations } from '../api/organizations.service';
import { getApiError } from '../api/auth.service';
import { useAuth } from '../hooks/useAuth';

import PhaseStepperHeader from '../components/edicion/PhaseStepperHeader';
import PhaseTransitionDialog from '../components/edicion/PhaseTransitionDialog';
import GeneralTab from '../components/edicion/tabs/GeneralTab';
import ProjectsTab from '../components/edicion/tabs/ProjectsTab';
import MilestonesTab from '../components/edicion/tabs/MilestonesTab';
import ParticipantsTab from '../components/edicion/tabs/ParticipantsTab';
import MentorsTab from '../components/edicion/tabs/MentorsTab';
import TeamsTab from '../components/edicion/tabs/TeamsTab';
import EvaluationTab from '../components/edicion/tabs/EvaluationTab';

export default function EditionManagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes('ADMIN') ?? false;
  const isMentor = user?.roles?.includes('MENTOR');
  const isNGOManager = user?.roles?.includes('NGO_MANAGER');
  const isCompanyManager = user?.roles?.includes('COMPANY_MANAGER');
  const orgFilter = (isNGOManager || isMentor || isCompanyManager) ? user?.organizationId ?? undefined : undefined;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);

  // ─── Data ───
  const [edition, setEdition] = useState<EditionDetail | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [participants, setParticipants] = useState<EditionParticipant[]>([]);
  const [mentorsList, setMentorsList] = useState<EditionMentor[]>([]);
  const [milestones, setMilestones] = useState<MilestoneSummary[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [orgs, setOrgs] = useState<Organization[]>([]);

  // ─── Phase Transition ───
  const [transitionDialogOpen, setTransitionDialogOpen] = useState(false);
  const [transitionSubmitting, setTransitionSubmitting] = useState(false);

  // ─── Fetch all data ───
  const fetchAll = useCallback(async (silent = false) => {
    if (!id) return;
    if (!silent) setLoading(true);
    setError('');
    try {
      const [ed, tsRes, ps, parts, ments, mils, us, os] = await Promise.all([
        getEdition(id),
        getTeams({ editionId: id }),
        getProjects(id),
        getParticipants(id, orgFilter),
        getMentors(id, orgFilter).catch(() => [] as EditionMentor[]),
        getMilestones(id),
        getUsers().catch(() => [] as UserProfile[]),
        getAllOrganizations().catch(() => [] as Organization[]),
      ]);
      setEdition(ed);
      setTeams(tsRes.data.filter((t: Team) => t.editionId === id));
      setProjects(ps.filter((p: Project) => p.editionId === id));
      setParticipants(parts);
      setMentorsList(ments);
      setMilestones(mils);
      setUsers(us);
      setOrgs(os);
    } catch (e) {
      setError(getApiError(e));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [id, orgFilter]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ─── Save Edition (General) ───
  const handleSaveEdition = async (dto: UpdateEditionDto) => {
    if (!id) return;
    try {
      await updateEdition(id, dto);
      const ed = await getEdition(id);
      setEdition(ed);
      setError('');
    } catch (e) {
      setError(getApiError(e));
      throw e;
    }
  };

  // ─── Phase Transition ───
  const handleOpenTransitionDialog = () => setTransitionDialogOpen(true);

  const handleConfirmTransition = async () => {
    if (!id || !edition) return;
    setTransitionSubmitting(true);
    try {
      const currentPhase = edition.status;
      const nextStatusMap: Record<EditionStatus, EditionStatus> = {
        PLANNED: 'OPEN',
        OPEN: 'TEAM_FORMING',
        TEAM_FORMING: 'EXECUTION',
        EXECUTION: 'CLOSING',
        CLOSING: 'FINISHED',
        FINISHED: 'ARCHIVED',
        ARCHIVED: 'ARCHIVED',
      };
      const nextStatus = nextStatusMap[currentPhase];
      if (!nextStatus || nextStatus === currentPhase) return;

      await updateEditionStatus(id, nextStatus);
      setTransitionDialogOpen(false);
      // Refresh all data
      const ed = await getEdition(id);
      setEdition(ed);
      setError('');
    } catch (e) {
      setError(getApiError(e));
    } finally {
      setTransitionSubmitting(false);
    }
  };

  // ─── Projects ───
  const handleCreateProject = async (dto: CreateProjectDto) => {
    try {
      await createProject(dto);
      const data = await getProjects(id!);
      setProjects(data.filter((p: Project) => p.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleUpdateProject = async (projId: string, dto: UpdateProjectDtoType) => {
    try {
      await updateProject(projId, dto);
      const data = await getProjects(id!);
      setProjects(data.filter((p: Project) => p.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleDeleteProject = async (projId: string) => {
    try {
      await deleteProject(projId);
      const data = await getProjects(id!);
      setProjects(data.filter((p: Project) => p.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleAssignToTeam = async (projectId: string, teamId: string) => {
    try {
      await assignProjectToTeam(projectId, teamId);
      const [pr, teRes] = await Promise.all([getProjects(id!), getTeams({ editionId: id! })]);
      setProjects(pr.filter((p: Project) => p.editionId === id));
      setTeams(teRes.data.filter((t: Team) => t.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  // ─── Participants ───
  const handleCreateParticipant = async (dto: CreateParticipantDto) => {
    try {
      await createParticipant(dto);
      const data = await getParticipants(id!, orgFilter);
      setParticipants(data);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleUpdateParticipant = async (partId: string, dto: UpdateParticipantDto) => {
    try {
      if (dto.status && Object.keys(dto).length === 1) {
        await updateParticipantStatus(partId, dto.status);
      } else {
        await updateParticipant(partId, dto);
      }
      const data = await getParticipants(id!, orgFilter);
      setParticipants(data);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleDeleteParticipant = async (partId: string) => {
    try {
      await deleteParticipant(partId);
      const data = await getParticipants(id!, orgFilter);
      setParticipants(data);
    } catch (e) { setError(getApiError(e)); }
  };

  // ─── Mentors ───
  const handleAddMentor = async (userId: string, organizationId: string) => {
    try {
      await createMentor({ editionId: id!, userId, organizationId: organizationId || undefined });
      const data = await getMentors(id!);
      setMentorsList(data);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleUpdateMentor = async (mentorId: string, dto: UpdateMentorDto) => {
    try {
      if (dto.status && Object.keys(dto).length === 1) {
        await updateMentorStatus(mentorId, dto.status);
      } else {
        await updateMentor(mentorId, dto);
      }
      const data = await getMentors(id!);
      setMentorsList(data);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleDeleteMentor = async (mentorId: string) => {
    try {
      await deleteMentor(mentorId);
      const data = await getMentors(id!);
      setMentorsList(data);
    } catch (e) { setError(getApiError(e)); }
  };

  // ─── Teams ───
  const handleCreateTeam = async (dto: CreateTeamDto) => {
    try {
      await createTeam(dto);
      const result = await getTeams({ editionId: id! });
      setTeams(result.data.filter((t: Team) => t.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleUpdateTeam = async (teamId: string, dto: UpdateTeamDtoType) => {
    try {
      await updateTeam(teamId, dto);
      const result = await getTeams({ editionId: id! });
      setTeams(result.data.filter((t: Team) => t.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleDeleteTeam = async (teamId: string) => {
    try {
      await deleteTeam(teamId);
      const result = await getTeams({ editionId: id! });
      setTeams(result.data.filter((t: Team) => t.editionId === id));
    } catch (e) { setError(getApiError(e)); }
  };

  const handleAssignParticipantToTeam = async (teamId: string, participantId: string) => {
    try {
      await assignParticipant({ teamId, participantId });
      await fetchAll(true);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleRemoveParticipantFromTeam = async (teamId: string, participantId: string) => {
    try {
      await removeParticipant({ teamId, participantId });
      await fetchAll(true);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleAssignMentorToTeam = async (teamId: string, mentorId: string) => {
    try {
      await assignMentor({ teamId, mentorId });
      await fetchAll(true);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleRemoveMentorFromTeam = async (teamId: string, mentorId: string) => {
    try {
      await removeMentor({ teamId, mentorId });
      await fetchAll(true);
    } catch (e) { setError(getApiError(e)); }
  };

  const handleGetTeamDetail = async (teamId: string): Promise<TeamDetail> => {
    return getTeam(teamId);
  };

  // ─── Milestones refresh ───
  const handleRefreshMilestones = async () => {
    try {
      const data = await getMilestones(id!);
      setMilestones(data);
    } catch (e) { setError(getApiError(e)); }
  };

  // ─── Phase-based permissions ───
  const status = edition?.status ?? 'PLANNED';
  const isReadOnly = status === 'ARCHIVED';
  const isPlanned = status === 'PLANNED';
  const isOpen = status === 'OPEN';
  const isTeamForming = status === 'TEAM_FORMING';
  const isExecution = status === 'EXECUTION';
  const isClosing = status === 'CLOSING';
  const isFinished = status === 'FINISHED';

  // ─── Tab configuration ───
  const tabs = [
    { label: 'General', show: true },
    { label: 'Proyectos', show: true },
    { label: 'Hitos', show: true },
    { label: 'Participantes', show: !isCompanyManager && (isOpen || isTeamForming || isExecution || isClosing || isFinished || isReadOnly) },
    { label: 'Mentores', show: !isNGOManager && (isOpen || isTeamForming || isExecution || isClosing || isFinished || isReadOnly) },
    { label: 'Equipos', show: isTeamForming || isExecution || isClosing || isFinished || isReadOnly },
    { label: 'Evaluación', show: !isNGOManager && !isCompanyManager && (isClosing || isFinished || isReadOnly) },
  ];

  const filteredTabs = tabs.filter(t => t.show);
  const visibleTabIndex = filteredTabs[tab] ? tab : 0;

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
        <IconButton onClick={() => navigate('/ediciones')} sx={{ mt: 2 }}>
          <ArrowBack /> Volver
        </IconButton>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F8FAFC', minHeight: '100vh', p: 3 }}>
      {/* Back + Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <IconButton onClick={() => navigate('/ediciones')}><ArrowBack /></IconButton>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#0F172A' }}>
          Gestión: {edition.name}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Phase Stepper + Banner + Action Button */}
      <PhaseStepperHeader
        status={status}
        onOpenTransitionDialog={handleOpenTransitionDialog}
        isAdmin={isAdmin}
      />

      {/* Tabs with phase-based visibility */}
      <Tabs
        value={visibleTabIndex}
        onChange={(_, v) => setTab(v)}
        sx={{ mb: 2, bgcolor: '#fff', borderRadius: 1 }}
      >
        {filteredTabs.map(t => (
          <Tab key={t.label} label={t.label} />
        ))}
      </Tabs>

      {/* Tab Content — rendered by matching label from filteredTabs */}
      {(() => {
        const activeLabel = filteredTabs[visibleTabIndex]?.label;
        switch (activeLabel) {
          case 'General':
            return (
              <GeneralTab
                edition={edition}
                isReadOnly={!isAdmin || !isPlanned || isReadOnly}
                onSaveEdition={handleSaveEdition}
              />
            );
          case 'Proyectos':
            return (
              <ProjectsTab
                editionId={id!}
                projects={projects}
                teams={teams}
                isReadOnly={!isAdmin || isReadOnly}
                isPlanned={isPlanned}
                canManage={isAdmin && (isPlanned || isOpen)}
                canAssignToTeam={isAdmin && isTeamForming}
                onCreateProject={handleCreateProject}
                onUpdateProject={handleUpdateProject}
                onDeleteProject={handleDeleteProject}
                onAssignToTeam={handleAssignToTeam}
              />
            );
          case 'Hitos':
            return (
              <MilestonesTab
                editionId={id!}
                milestones={milestones}
                isPlanned={isPlanned}
                canManage={isAdmin && isPlanned}
                onRefreshMilestones={handleRefreshMilestones}
                editionStartDate={edition.startDate}
                editionEndDate={edition.endDate}
              />
            );
          case 'Participantes':
            return (
              <ParticipantsTab
                editionId={id!}
                participants={participants}
                users={users}
                orgs={orgs}
                canManage={isAdmin && isOpen}
                canValidate={(isAdmin || isNGOManager) && (isOpen || isTeamForming)}
                isConvocatoria={isOpen}
                onCreateParticipant={handleCreateParticipant}
                onUpdateParticipant={handleUpdateParticipant}
                onDeleteParticipant={handleDeleteParticipant}
              />
            );
          case 'Mentores':
            return (
              <MentorsTab
                editionId={id!}
                mentors={mentorsList}
                users={users}
                orgs={orgs}
                canManage={isAdmin && isOpen}
                canValidate={isAdmin && (isOpen || isTeamForming)}
                isConvocatoria={isOpen}
                onAddMentor={handleAddMentor}
                onUpdateMentor={handleUpdateMentor}
                onDeleteMentor={handleDeleteMentor}
              />
            );
          case 'Equipos': {
            const ngoTeamNames = isNGOManager
              ? new Set(participants.map((p: any) => p.teamAssignments?.[0]?.team?.name || p.teamName).filter(Boolean))
              : null;
            const displayedTeams = (isNGOManager && ngoTeamNames)
              ? teams.filter(t => ngoTeamNames.has(t.name))
              : teams;
            return (
              <TeamsTab
                editionId={id!}
                teams={displayedTeams}
                participants={participants}
                mentors={mentorsList}
                canManage={isAdmin && isTeamForming}
                canAssignParticipants={isAdmin && isTeamForming}
                canAssignMentors={isAdmin && isTeamForming}
                onCreateTeam={handleCreateTeam}
                onUpdateTeam={handleUpdateTeam}
                onDeleteTeam={handleDeleteTeam}
                onAssignParticipant={handleAssignParticipantToTeam}
                onRemoveParticipant={handleRemoveParticipantFromTeam}
                onAssignMentor={handleAssignMentorToTeam}
                onRemoveMentor={handleRemoveMentorFromTeam}
                onGetTeamDetail={handleGetTeamDetail}
              />
            );
          }
          case 'Evaluación':
            return (
              <EvaluationTab
                teams={teams}
                participants={participants}
                mentors={mentorsList}
                milestones={milestones}
                isClosing={isClosing}
                isFinished={isFinished}
                isReadOnly={isReadOnly}
              />
            );
          default:
            return null;
        }
      })()}

      {/* Phase Transition Dialog */}
      <PhaseTransitionDialog
        open={transitionDialogOpen}
        currentStatus={status}
        onClose={() => setTransitionDialogOpen(false)}
        onConfirm={handleConfirmTransition}
        submitting={transitionSubmitting}
      />
    </Box>
  );
}
