import { IsEnum } from 'class-validator';
import { MentorStatus } from '../../../../database/enums';

export class UpdateMentorStatusDto {
  @IsEnum(MentorStatus)
  status: MentorStatus;
}
