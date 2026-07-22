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
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Team Mentor')
@Controller('team-mentor')
export class TeamMentorController {
  constructor(private readonly teamMentorService: TeamMentorService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new team mentor relationship' })
  create(@Body() createTeamMentorDto: CreateTeamMentorDto) {
    return this.teamMentorService.create(createTeamMentorDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all team mentor relationships' })
  findAll() {
    return this.teamMentorService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a team mentor relationship by id' })
  findOne(@Param('id') id: string) {
    return this.teamMentorService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team mentor relationship' })
  update(
    @Param('id') id: string,
    @Body() updateTeamMentorDto: UpdateTeamMentorDto,
  ) {
    return this.teamMentorService.update(+id, updateTeamMentorDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a team mentor relationship' })
  remove(@Param('id') id: string) {
    return this.teamMentorService.remove(+id);
  }
}
