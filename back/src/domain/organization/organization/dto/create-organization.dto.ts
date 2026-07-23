import {
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationReferentDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "The referent's first name",
    example: 'John',
  })
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "The referent's last name",
    example: 'Doe',
  })
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({
    description: "The referent's email address",
    example: 'john.doe@example.com',
  })
  email: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: "The referent's job title",
    example: 'Project Manager',
    required: false,
  })
  jobTitle?: string;
}

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'The name of the organization',
    example: 'Acme Inc.',
  })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'The type of the organization',
    example: 'Technology',
  })
  type: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: 'A description of the organization',
    example: 'A leading provider of innovative solutions.',
    required: false,
  })
  description?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrganizationReferentDto)
  @IsOptional()
  @ApiProperty({ type: [CreateOrganizationReferentDto], required: false })
  referents?: CreateOrganizationReferentDto[];
}
