import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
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
import { UserRole } from '../../../database/enums';
import { Public } from '../../auth/decorators/public.decorator';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { UpdateParticipantStatusDto } from './dto/update-participant-status.dto';
import { UpdateParticipantMetricsDto } from './dto/update-participant-metrics.dto';
import { EditionParticipantService } from './edition_participant.service';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';
import { ActiveParticipantResponseDto } from './dto/active-participants-response.dto';
import { RegisterParticipantDto } from './dto/register-participant.dto';

@ApiTags('Edition Participant')
@Controller('edition-participant')
@UseGuards(JwtAuthGuard)
export class EditionParticipantController {
  constructor(
    private readonly editionParticipantService: EditionParticipantService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'Inscripción pública de alumnos — no requiere autenticación',
  })
  @ApiBody({ type: RegisterParticipantDto })
  @ApiResponse({
    status: 201,
    description: 'Registro exitoso, pendiente de validación por ONG',
  })
  @ApiResponse({ status: 400, description: 'La convocatoria no está abierta' })
  @ApiResponse({
    status: 409,
    description: 'Ya estás registrado en esta edición',
  })
  async registerPublic(
    @Body() dto: RegisterParticipantDto,
  ): Promise<{ message: string; participationId: string }> {
    return this.editionParticipantService.registerPublic(dto);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new edition participant' })
  @ApiBody({ type: CreateEditionParticipantDto })
  @ApiResponse({
    status: 201,
    description: 'Edition participant created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createDto: CreateEditionParticipantDto) {
    return this.editionParticipantService.create(createDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find all edition participants' })
  @ApiQuery({ name: 'editionId', required: false, type: String })
  @ApiQuery({ name: 'organizationId', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Edition participants returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(
    @Query('editionId') editionId?: string,
    @Query('organizationId') organizationId?: string,
  ) {
    return this.editionParticipantService.findAll(editionId, organizationId);
  }

  @Get('active')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Obtiene participantes de ediciones activas según rol del usuario',
  })
  async getActiveParticipants(
    @Request() req,
  ): Promise<ActiveParticipantResponseDto[]> {
    const userRole = req.user.roles?.[0] ?? '';
    return this.editionParticipantService.findByActiveEdition(
      req.user.id,
      userRole,
      req.user.organizationId,
    );
  }

  @Get('past-approved-users')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.NGO_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene usuarios aprobados en ediciones anteriores' })
  @ApiQuery({ name: 'editionId', required: true, type: String })
  @ApiQuery({ name: 'organizationId', required: false, type: String })
  async getPastApprovedUsers(
    @Query('editionId') editionId: string,
    @Request() req: any,
    @Query('organizationId') organizationId?: string,
  ) {
    const orgId = req.user.roles[0] === UserRole.NGO_MANAGER ? req.user.organizationId : organizationId;
    return this.editionParticipantService.findPastApprovedUsers(editionId, orgId);
  }

  @Post('bulk-add-past-users')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.NGO_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Agrega múltiples usuarios de ediciones anteriores directamente como aprobados' })
  async bulkAddPastUsers(
    @Body() body: { editionId: string; userIds: string[]; organizationId?: string },
    @Request() req: any,
  ) {
    const orgId = req.user.roles[0] === UserRole.NGO_MANAGER ? req.user.organizationId : body.organizationId;
    return this.editionParticipantService.bulkAddPastUsers(body.editionId, body.userIds, orgId);
  }

  @Get('my-status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Obtiene el estado de participación en la edición activa',
  })
  async getMyStatus(@Request() req): Promise<MyParticipationStatusResponseDto> {
    return this.editionParticipantService.findMyStatus(req.user.id);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find an edition participant by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Edition participant ID' })
  @ApiResponse({
    status: 200,
    description: 'Edition participant returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Edition participant not found' })
  findOne(@Param('id') id: string) {
    return this.editionParticipantService.findOne(id);
  }

  @Get(':id/graduate-status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Verifica si un participante puede ser finalizado (evaluaciones aprobadas)',
  })
  async getGraduateStatus(@Param('id') id: string) {
    return this.editionParticipantService.canGraduate(id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.NGO_MANAGER, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Actualiza el estado de un participante en la edición',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateParticipantStatusDto,
    @Request() req,
  ) {
    return this.editionParticipantService.updateParticipantStatus(
      id,
      dto,
      req.user.roles[0],
    );
  }

  @Patch(':id/metrics')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.NGO_MANAGER, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Actualiza métricas (asistencia, participación, observaciones) de un participante',
  })
  async updateMetrics(
    @Param('id') id: string,
    @Body() dto: UpdateParticipantMetricsDto,
    @Request() req,
  ) {
    return this.editionParticipantService.updateMetrics(id, dto, req.user);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an edition participant' })
  @ApiParam({ name: 'id', type: String, description: 'Edition participant ID' })
  @ApiBody({ type: UpdateEditionParticipantDto })
  @ApiResponse({
    status: 200,
    description: 'Edition participant updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateEditionParticipantDto,
  ) {
    return this.editionParticipantService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an edition participant' })
  @ApiParam({ name: 'id', type: String, description: 'Edition participant ID' })
  @ApiResponse({
    status: 200,
    description: 'Edition participant deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.editionParticipantService.remove(id);
  }
}
