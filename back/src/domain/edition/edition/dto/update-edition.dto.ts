import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { EditionStatus } from '../../../../database/enums';
import { CreateEditionDto } from './create-edition.dto';

export class UpdateEditionDto extends PartialType(CreateEditionDto) {
  @ApiProperty({
    description: 'The status of the edition',
    example: EditionStatus.EXECUTION,
    required: false,
  })
  @IsOptional()
  @IsEnum(EditionStatus)
  status?: EditionStatus;
}
