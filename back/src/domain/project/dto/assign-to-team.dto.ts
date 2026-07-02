import { IsUUID } from 'class-validator';

export class AssignToTeamDto {
  @IsUUID()
  teamId: string;
}
