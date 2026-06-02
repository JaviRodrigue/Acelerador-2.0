import { PartialType } from '@nestjs/swagger';
import { CreateEditionMentorDto } from './create-edition_mentor.dto';

export class UpdateEditionMentorDto extends PartialType(CreateEditionMentorDto) {}
