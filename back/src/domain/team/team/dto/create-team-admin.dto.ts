import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateTeamAdminDto {
  @ApiProperty({ description: 'The name of the team', example: 'The A-Team' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'The ID of the edition this team belongs to' })
  @IsUUID()
  editionId: string;
}
