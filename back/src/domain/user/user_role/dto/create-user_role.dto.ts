import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateUserRoleDto {
  @ApiProperty({ description: 'The ID of the user' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'The ID of the role' })
  @IsUUID()
  roleId: string;
}

