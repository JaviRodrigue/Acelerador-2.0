import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateTeamAdminDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUUID()
  editionId: string;
}
