import { PartialType } from '@nestjs/swagger';
import { CreateTeamMentorDto } from './create-team_mentor.dto';

export class UpdateTeamMentorDto extends PartialType(CreateTeamMentorDto) {}
