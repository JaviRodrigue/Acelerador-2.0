import { PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { MentorStatus } from '../../../../database/enums';
import { CreateEditionMentorDto } from './create-edition_mentor.dto';

export class UpdateEditionMentorDto extends PartialType(
  CreateEditionMentorDto,
) {
  @IsOptional()
  @IsEnum(MentorStatus)
  status?: MentorStatus;
}
