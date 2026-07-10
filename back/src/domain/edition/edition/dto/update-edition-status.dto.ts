import { IsEnum } from 'class-validator';
import { EditionStatus } from '../../../../database/enums';

export class UpdateEditionStatusDto {
  @IsEnum(EditionStatus)
  status: EditionStatus;
}
