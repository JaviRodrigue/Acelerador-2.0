import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { ActiveTeamResponseDto } from './dto/active-teams-response.dto';
import { TeamDetailResponseDto } from './dto/team-detail-response.dto';
import { TeamProjectQueryDto } from './dto/team-project-query.dto';
import { TeamProjectResponseDto } from './dto/team-project-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { AuthenticatedUser } from '../../auth/interfaces/authenticated-user.interface';
import { ProjectStatus, UserRole } from '../../../database/enums';
import { UpdateTeamStatusDto } from './dto/update-team-status.dto';
import { CreateTeamAdminDto } from './dto/create-team-admin.dto';
import { CreateTeamResponseDto } from './dto/create-team-response.dto';
import { AssignParticipantDto } from '../team_participant/dto/assign-participant.dto';
import { AssignMentorDto } from '../team_mentor/dto/assign-mentor.dto';
import { RemoveParticipantDto } from '../team_participant/dto/remove-participant.dto';
import { RemoveMentorDto } from '../team_mentor/dto/remove-mentor.dto';
import { TeamListQueryDto } from './dto/team-list-query.dto';
import { TeamPaginationQueryDto } from './dto/team-pagination-query.dto';

@ApiTags('Team')
@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'El admin crea un nuevo equipo en una edición' })
  @ApiBody({ type: CreateTeamAdminDto })
  @ApiResponse({ status: 201, description: 'Team created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createTeam(
    @Body() dto: CreateTeamAdminDto,
  ): Promise<CreateTeamResponseDto> {
    return this.teamService.createTeam(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Listar equipos, opcionalmente filtrar por edición',
  })
  @ApiQuery({ name: 'editionId', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Teams returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(@Query() query: TeamListQueryDto) {
    return this.teamService.findAll(query);
  }

  @Get('active')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all active teams (ADMIN)' })
  @ApiResponse({ status: 200, type: [ActiveTeamResponseDto] })
  getActiveTeams() {
    return this.teamService.findActiveTeams();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('mine')
  @ApiOperation({ summary: 'Find my teams' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Teams returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findMine(
    @Req() req: { user: AuthenticatedUser },
    @Query() query: TeamPaginationQueryDto,
  ) {
    const user = req.user;
    return this.teamService.findMyTeams(user.id, user.roles, query);
  }

  @Post('assign-participant')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'El admin asigna un participante a un equipo' })
  @ApiBody({ type: AssignParticipantDto })
  @ApiResponse({ status: 200, description: 'Participant assigned successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async assignParticipant(
    @Body() dto: AssignParticipantDto,
  ): Promise<{ message: string }> {
    return this.teamService.assignParticipant(dto);
  }

  @Post('assign-mentor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'El admin asigna un mentor a un equipo' })
  @ApiBody({ type: AssignMentorDto })
  @ApiResponse({ status: 200, description: 'Mentor assigned successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async assignMentor(
    @Body() dto: AssignMentorDto,
  ): Promise<{ message: string }> {
    return this.teamService.assignMentor(dto);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'El mentor actualiza el estado de su equipo' })
  @ApiParam({ name: 'id', type: String, description: 'Team ID' })
  @ApiBody({ type: UpdateTeamStatusDto })
  @ApiResponse({ status: 200, description: 'Team status updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateStatus(
    @Param('id') teamId: string,
    @Request() req,
    @Body() dto: UpdateTeamStatusDto,
  ) {
    return this.teamService.updateTeamStatus(teamId, req.user.id, dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener detalle de un equipo' })
  @ApiParam({ name: 'id', type: String, description: 'Team ID' })
  @ApiResponse({ status: 200, description: 'Team returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Team not found' })
  findOne(@Param('id') id: string) {
    return this.teamService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar equipo (nombre, estado)' })
  @ApiParam({ name: 'id', type: String, description: 'Team ID' })
  @ApiBody({ type: UpdateTeamDto })
  @ApiResponse({ status: 200, description: 'Team updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(@Param('id') id: string, @Body() updateTeamDto: UpdateTeamDto) {
    return this.teamService.update(id, updateTeamDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar equipo' })
  @ApiParam({ name: 'id', type: String, description: 'Team ID' })
  @ApiResponse({ status: 200, description: 'Team deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.teamService.remove(id);
  }

  @Post('remove-participant')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover un participante de un equipo' })
  @ApiBody({ type: RemoveParticipantDto })
  @ApiResponse({ status: 200, description: 'Participant removed successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removeParticipant(
    @Body() dto: RemoveParticipantDto,
  ): Promise<{ message: string }> {
    return this.teamService.removeParticipant(dto);
  }

  @Post('remove-mentor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover un mentor de un equipo' })
  @ApiBody({ type: RemoveMentorDto })
  @ApiResponse({ status: 200, description: 'Mentor removed successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removeMentor(
    @Body() dto: RemoveMentorDto,
  ): Promise<{ message: string }> {
    return this.teamService.removeMentor(dto);
  }

  @Get(':id/project')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get project assigned to a team (ADMIN)' })
  @ApiParam({ name: 'id', type: String, description: 'Team UUID' })
  @ApiQuery({ name: 'status', enum: ProjectStatus, required: false })
  @ApiResponse({ status: 200, type: TeamProjectResponseDto })
  @ApiResponse({ status: 404, description: 'Team not found' })
  findTeamProject(
    @Param('id') id: string,
    @Query() query: TeamProjectQueryDto,
  ) {
    return this.teamService.findTeamProject(id, query);
  }
}
