import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TeamParticipantService } from './team_participant.service';
import { CreateTeamParticipantDto } from './dto/create-team_participant.dto';
import { UpdateTeamParticipantDto } from './dto/update-team_participant.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Team Participant')
@Controller('team-participant')
export class TeamParticipantController {
  constructor(
    private readonly teamParticipantService: TeamParticipantService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new team participant relationship' })
  create(@Body() createTeamParticipantDto: CreateTeamParticipantDto) {
    return this.teamParticipantService.create(createTeamParticipantDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all team participant relationships' })
  findAll() {
    return this.teamParticipantService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a team participant relationship by id' })
  findOne(@Param('id') id: string) {
    return this.teamParticipantService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a team participant relationship' })
  update(
    @Param('id') id: string,
    @Body() updateTeamParticipantDto: UpdateTeamParticipantDto,
  ) {
    return this.teamParticipantService.update(+id, updateTeamParticipantDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a team participant relationship' })
  remove(@Param('id') id: string) {
    return this.teamParticipantService.remove(+id);
  }
}
