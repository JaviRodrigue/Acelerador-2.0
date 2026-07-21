import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MentorStatus } from '../../../../database/enums';

export class UpdateMentorStatusDto {
  @ApiProperty({
    description: 'The status of the mentor',
    example: MentorStatus.ACTIVE,
  })
  @IsEnum(MentorStatus)
  status: MentorStatus;
}
