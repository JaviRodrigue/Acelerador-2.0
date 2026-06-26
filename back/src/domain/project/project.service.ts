import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectStatus } from '../../database/enums';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  create(createProjectDto: CreateProjectDto) {
    return 'This action adds a new project';
  }

  findAll() {
    return `This action returns all project`;
  }

  findOne(id: number) {
    return `This action returns a #${id} project`;
  }

  update(id: number, updateProjectDto: UpdateProjectDto) {
    return `This action updates a #${id} project`;
  }

  remove(id: number) {
    return `This action removes a #${id} project`;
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

