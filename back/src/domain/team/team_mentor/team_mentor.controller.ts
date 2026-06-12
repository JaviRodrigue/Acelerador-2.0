import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TeamMentorService } from './team_mentor.service';
import { CreateTeamMentorDto } from './dto/create-team_mentor.dto';
import { UpdateTeamMentorDto } from './dto/update-team_mentor.dto';

@Controller('team-mentor')
export class TeamMentorController {
  constructor(private readonly teamMentorService: TeamMentorService) {}

  @Post()
  create(@Body() createTeamMentorDto: CreateTeamMentorDto) {
    return this.teamMentorService.create(createTeamMentorDto);
  }

  @Get()
  findAll() {
    return this.teamMentorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teamMentorService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTeamMentorDto: UpdateTeamMentorDto,
  ) {
    return this.teamMentorService.update(+id, updateTeamMentorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.teamMentorService.remove(+id);
  }
}
