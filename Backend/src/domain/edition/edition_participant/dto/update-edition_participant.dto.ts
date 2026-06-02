import { PartialType } from '@nestjs/swagger';
import { CreateEditionParticipantDto } from './create-edition_participant.dto';

export class UpdateEditionParticipantDto extends PartialType(CreateEditionParticipantDto) {}
