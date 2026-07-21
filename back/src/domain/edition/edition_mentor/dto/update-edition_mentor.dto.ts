import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { MentorStatus } from '../../../../database/enums';
import { CreateEditionMentorDto } from './create-edition_mentor.dto';

export class UpdateEditionMentorDto extends PartialType(
  CreateEditionMentorDto,
) {
  @ApiProperty({
    description: 'The status of the mentor',
    example: MentorStatus.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(MentorStatus)
  status?: MentorStatus;
}
