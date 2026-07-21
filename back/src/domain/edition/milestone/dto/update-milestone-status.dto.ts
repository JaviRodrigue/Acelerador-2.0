import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MilestoneStatus } from '../entities/milestone.entity';

export class UpdateMilestoneStatusDto {
  @ApiProperty({
    description: 'The status of the milestone',
    example: MilestoneStatus.COMPLETED,
  })
  @IsEnum(MilestoneStatus)
  status: MilestoneStatus;
}
