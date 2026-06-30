import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Followup } from './entities/followup.entity';
import { EditionMentor } from '../edition/edition_mentor/entities/edition_mentor.entity';
import { MentorStatus } from '../../database/enums';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';

@Injectable()
export class FollowupService {
  constructor(
    @InjectRepository(Followup)
    private readonly followupRepository: Repository<Followup>,
    @InjectRepository(EditionMentor)
    private readonly editionMentorRepository: Repository<EditionMentor>,
  ) {}

  create(createFollowupDto: CreateFollowupDto): any {
    return 'This action adds a new followup';
  }

  findAll(): any {
    return `This action returns all followup`;
  }

  findOne(id: number): any {
    return `This action returns a #${id} followup`;
  }

  update(id: number, updateFollowupDto: UpdateFollowupDto): any {
    return `This action updates a #${id} followup`;
  }

  remove(id: number): any {
    return `This action removes a #${id} followup`;
  }

  async registerObservation(
    userId: string,
    dto: CreateFollowupDto,
  ): Promise<Followup> {
    const editionMentor = await this.editionMentorRepository.findOne({
      where: { userId, status: Not(MentorStatus.FINISHED) },
      order: { createdAt: 'DESC' },
    });

    if (!editionMentor) {
      throw new NotFoundException('No sos mentor activo en ninguna edición');
    }

    const followup = this.followupRepository.create({
      teamId: dto.teamId,
      mentorId: editionMentor.id,
      observations: dto.observations,
      alerts: dto.alerts,
      participationLevel: dto.participationLevel,
      attendance: dto.attendance,
    });

    return this.followupRepository.save(followup);
  }
}
