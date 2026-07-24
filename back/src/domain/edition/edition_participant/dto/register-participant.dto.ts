import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';

export class RegisterParticipantDto {
  @ApiProperty({ description: 'The ID of the edition' })
  @IsUUID()
  editionId: string;

  @ApiProperty({ description: 'The ID of the organization' })
  @IsUUID()
  organizationId: string;

  @ApiProperty({ description: 'The email of the participant' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'The first name of the participant' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'The last name of the participant' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ description: 'The password for the account' })
  @IsString()
  @MinLength(8)
  password: string;
}
