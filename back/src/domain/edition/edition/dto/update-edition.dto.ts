import { PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { EditionStatus } from '../../../../database/enums';
import { CreateEditionDto } from './create-edition.dto';

export class UpdateEditionDto extends PartialType(CreateEditionDto) {
  @IsOptional()
  @IsEnum(EditionStatus)
  status?: EditionStatus;
}
