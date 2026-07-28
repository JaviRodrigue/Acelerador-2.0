import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditionStatus, EvaluationResult, ProjectStatus } from '../../../database/enums';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { EvaluationResponseDto } from './dto/evaluation-response.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { Evaluation } from './entities/evaluation.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { Project } from '../../project/entities/project.entity';

@Injectable()
export class EvaluationService {
  constructor(
    @InjectRepository(Evaluation)
    private readonly evaluationRepository: Repository<Evaluation>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async create(
    dto: CreateEvaluationDto,
    evaluatorId: string,
  ): Promise<EvaluationResponseDto> {
    const edition = await this.editionRepository.findOne({
      where: { id: dto.editionId },
    });

    if (!edition) {
      throw new NotFoundException('Edición no encontrada');
    }

    if (edition.status !== EditionStatus.CLOSING) {
      throw new BadRequestException(
        'Las evaluaciones solo están disponibles en la fase de evaluación/cierre',
      );
    }

    const project = await this.projectRepository.findOne({
      where: { id: dto.projectId },
    });
    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }
    if (project.status !== ProjectStatus.PRESENTED) {
      throw new BadRequestException(
        'Solo se pueden evaluar proyectos en estado "Presentado"',
      );
    }

    const existing = await this.evaluationRepository.findOne({
      where: { projectId: dto.projectId, evaluatorId },
    });

    if (existing) {
      throw new ConflictException('Ya evaluaste este proyecto');
    }

    const evaluation = this.evaluationRepository.create({
      editionId: dto.editionId,
      projectId: dto.projectId,
      evaluatorId,
      observations: dto.observations,
      result: dto.result,
    });

    const saved = await this.evaluationRepository.save(evaluation);

    if (dto.result === EvaluationResult.APPROVED || dto.result === EvaluationResult.OUTSTANDING) {
      await this.projectRepository.update(dto.projectId, { status: ProjectStatus.FINISHED });
    } else if (dto.result === EvaluationResult.REJECTED) {
      await this.projectRepository.update(dto.projectId, { status: ProjectStatus.REJECTED });
    }

    const full = await this.evaluationRepository
      .createQueryBuilder('ev')
      .leftJoinAndSelect('ev.edition', 'edition')
      .leftJoinAndSelect('ev.project', 'project')
      .leftJoinAndSelect('ev.evaluator', 'evaluator')
      .where('ev.id = :id', { id: saved.id })
      .getOne();

    return EvaluationResponseDto.from(full);
  }

  async findAll(editionId?: string): Promise<EvaluationResponseDto[]> {
    const qb = this.evaluationRepository
      .createQueryBuilder('ev')
      .leftJoinAndSelect('ev.edition', 'edition')
      .leftJoinAndSelect('ev.project', 'project')
      .leftJoinAndSelect('ev.evaluator', 'evaluator')
      .orderBy('ev.created_at', 'DESC');

    if (editionId) {
      qb.where('ev.edition_id = :editionId', { editionId });
    }

    const evaluations = await qb.getMany();
    return evaluations.map(EvaluationResponseDto.from);
  }

  findOne(id: number) {
    return `This action returns a #${id} evaluation`;
  }

  update(id: number, updateEvaluationDto: UpdateEvaluationDto) {
    return `This action updates a #${id} evaluation`;
  }

  remove(id: number) {
    return `This action removes a #${id} evaluation`;
  }
}
