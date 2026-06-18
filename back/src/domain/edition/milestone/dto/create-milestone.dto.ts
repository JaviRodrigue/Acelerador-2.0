import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { MilestoneType } from '../../../../database/enums';

export class CreateMilestoneDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  date: string;

  @IsEnum(MilestoneType)
  type: MilestoneType;

  @IsUUID()
  editionId: string;
}
