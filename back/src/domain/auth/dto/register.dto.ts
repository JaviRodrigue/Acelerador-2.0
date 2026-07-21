import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../../database/enums';

export class RegisterDto {
  @ApiProperty({ description: "The user's first name", example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ description: "The user's last name", example: 'Doe' })
  @IsString()
  lastName: string;

  @ApiProperty({
    description: "The user's email address",
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: "The user's password (at least 8 characters)",
    example: 'password123',
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({
    description: "The URL of the user's avatar",
    example: 'https://example.com/avatar.png',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({
    description: "The user's role",
    enum: UserRole,
    example: UserRole.PARTICIPANT,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
