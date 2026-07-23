<<<<<<< HEAD
import { IsOptional, IsUUID } from 'class-validator';
=======
import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
>>>>>>> 406f242aa878c31b825e3c5164a385ab7c074106

export class CreateEditionParticipantDto {
  @ApiProperty({ description: 'The ID of the edition' })
  @IsUUID()
  editionId: string;

  @ApiProperty({ description: 'The ID of the user' })
  @IsUUID()
  userId: string;

<<<<<<< HEAD
  @IsOptional()
=======
  @ApiProperty({ description: 'The ID of the organization' })
>>>>>>> 406f242aa878c31b825e3c5164a385ab7c074106
  @IsUUID()
  organizationId?: string;
}
