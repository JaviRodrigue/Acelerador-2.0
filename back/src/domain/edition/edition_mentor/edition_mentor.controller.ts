import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { EditionMentorService } from './edition_mentor.service';
import { CreateEditionMentorDto } from './dto/create-edition_mentor.dto';
import { UpdateEditionMentorDto } from './dto/update-edition_mentor.dto';

@Controller('edition-mentor')
export class EditionMentorController {
  constructor(private readonly editionMentorService: EditionMentorService) {}

  @Post()
  create(@Body() createEditionMentorDto: CreateEditionMentorDto) {
    return this.editionMentorService.create(createEditionMentorDto);
  }

  @Get()
  findAll() {
    return this.editionMentorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.editionMentorService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEditionMentorDto: UpdateEditionMentorDto) {
    return this.editionMentorService.update(+id, updateEditionMentorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.editionMentorService.remove(+id);
  }
}
