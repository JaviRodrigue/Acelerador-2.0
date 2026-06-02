import { Injectable } from '@nestjs/common';
import { CreateTeamMentorDto } from './dto/create-team_mentor.dto';
import { UpdateTeamMentorDto } from './dto/update-team_mentor.dto';

@Injectable()
export class TeamMentorService {
  create(createTeamMentorDto: CreateTeamMentorDto) {
    return 'This action adds a new teamMentor';
  }

  findAll() {
    return `This action returns all teamMentor`;
  }

  findOne(id: number) {
    return `This action returns a #${id} teamMentor`;
  }

  update(id: number, updateTeamMentorDto: UpdateTeamMentorDto) {
    return `This action updates a #${id} teamMentor`;
  }

  remove(id: number) {
    return `This action removes a #${id} teamMentor`;
  }
}
