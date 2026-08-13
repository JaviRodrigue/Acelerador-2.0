import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { ProjectStatus, EditionStatus } from '../../database/enums';
import { Team } from '../team/team/entities/team.entity';
import { Edition } from '../edition/edition/entities/edition.entity';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
  ) {}

  async create(dto: CreateProjectDto): Promise<Project> {
    const project = this.projectRepository.create({
      title: dto.title,
      description: dto.description,
      editionId: dto.editionId,
      status: ProjectStatus.AVAILABLE,
    });
    return this.projectRepository.save(project);
  }

  async findAll(editionId?: string): Promise<ProjectResponseDto[]> {
    const qb = this.projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.edition', 'edition')
      .leftJoinAndSelect('project.team', 'team')
      .orderBy('project.createdAt', 'DESC');

    if (editionId) {
      qb.where('project.editionId = :editionId', { editionId });
    }

    const projects = await qb.getMany();
    return projects.map(ProjectResponseDto.from);
  }

  async findOne(id: string): Promise<Project | null> {
    return this.projectRepository.findOne({
      where: { id },
      relations: { team: true },
    });
  }

  async update(id: string, dto: UpdateProjectDto): Promise<Project | null> {
    if (dto.status) {
      const project = await this.projectRepository.findOne({ where: { id } });
      if (!project) throw new NotFoundException('Proyecto no encontrado');

      const allowedTransitions: Record<ProjectStatus, ProjectStatus[]> = {
        [ProjectStatus.AVAILABLE]: [ProjectStatus.ASSIGNED],
        [ProjectStatus.ASSIGNED]: [ProjectStatus.AVAILABLE, ProjectStatus.IN_DEVELOPMENT],
        [ProjectStatus.IN_DEVELOPMENT]: [ProjectStatus.PRESENTED],
        [ProjectStatus.PRESENTED]: [ProjectStatus.FINISHED, ProjectStatus.REJECTED],
        [ProjectStatus.FINISHED]: [],
        [ProjectStatus.REJECTED]: [],
      };

      const allowed = allowedTransitions[project.status] ?? [];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `No se puede cambiar de "${project.status}" a "${dto.status}"`,
        );
      }

      if (project.status === ProjectStatus.IN_DEVELOPMENT && dto.status === ProjectStatus.PRESENTED) {
        const teamWithMilestones = await this.teamRepository.findOne({
          where: { projectId: id },
          relations: { teamMilestones: true },
        });

        if (teamWithMilestones && teamWithMilestones.teamMilestones) {
          const hasUnapproved = teamWithMilestones.teamMilestones.some(
            (m) => m.status !== 'APPROVED',
          );
          if (hasUnapproved) {
            throw new BadRequestException(
              'Todos los hitos deben estar aprobados para poder presentar el proyecto',
            );
          }
        }
      }
    }

    await this.projectRepository.update(id, dto as any);
    return this.projectRepository.findOne({
      where: { id },
      relations: { team: true },
    });
  }

  async remove(id: string): Promise<void> {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Proyecto no encontrado');

    const teamWithProject = await this.teamRepository.findOne({
      where: { projectId: id },
    });
    if (teamWithProject) {
      await this.teamRepository.update(teamWithProject.id, {
        projectId: null as any,
      });
    }

    await this.projectRepository.delete(id);
  }

  async assignToTeam(
    projectId: string,
    teamId: string,
  ): Promise<{ message: string }> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) throw new NotFoundException('Proyecto no encontrado');

    const edition = await this.editionRepository.findOne({
      where: { id: project.editionId },
    });
    if (!edition) throw new NotFoundException('Edición no encontrada');

    if (edition.status !== EditionStatus.TEAM_FORMING) {
      throw new BadRequestException(
        'Solo se pueden asignar proyectos a equipos durante la fase de armado de equipos',
      );
    }

    const team = await this.teamRepository.findOne({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Equipo no encontrado');

    const previousTeam = await this.teamRepository.findOne({
      where: { projectId },
    });
    if (previousTeam && previousTeam.id !== teamId) {
      await this.teamRepository.update(previousTeam.id, {
        projectId: null as any,
      });
      await this.projectRepository.update(projectId, {
        status: ProjectStatus.AVAILABLE,
      });
    }

    if (team.projectId && team.projectId !== projectId) {
      await this.projectRepository.update(team.projectId, {
        status: ProjectStatus.AVAILABLE,
      });
    }

    await this.teamRepository.update(teamId, { projectId });
    await this.projectRepository.update(projectId, {
      status: ProjectStatus.ASSIGNED,
    });
    return { message: 'Proyecto asignado al equipo correctamente' };
  }

  async findFinalProjects(): Promise<any[]> {
    const projects = await this.projectRepository
      .createQueryBuilder('project')
      .innerJoinAndSelect('project.edition', 'edition')
      .leftJoinAndSelect('project.team', 'team')
      .where('project.status IN (:...statuses)', {
        statuses: [ProjectStatus.PRESENTED, ProjectStatus.FINISHED],
      })
      .orderBy('project.created_at', 'DESC')
      .getMany();

    return projects.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description ?? null,
      status: p.status,
      editionName: p.edition?.name ?? '',
      teamName: p.team?.name ?? null,
    }));
  }
}
