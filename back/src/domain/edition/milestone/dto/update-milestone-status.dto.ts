import { IsEnum } from 'class-validator';
import { MilestoneStatus } from '../entities/milestone.entity';

export class UpdateMilestoneStatusDto {
  @IsEnum(MilestoneStatus)
  status: MilestoneStatus;
}
