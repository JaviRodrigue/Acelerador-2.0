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
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { UpdateParticipantStatusDto } from './dto/update-participant-status.dto';
import { EditionParticipantService } from './edition_participant.service';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';
import { ActiveParticipantResponseDto } from './dto/active-participants-response.dto';

@Controller('edition-participant')
@UseGuards(JwtAuthGuard)
export class EditionParticipantController {
  constructor(
    private readonly editionParticipantService: EditionParticipantService,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createDto: CreateEditionParticipantDto) {
    return this.editionParticipantService.create(createDto);
  }

  @Get()
  findAll(@Query('editionId') editionId?: string) {
    return this.editionParticipantService.findAll(editionId);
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
  findOne(@Param('id') id: string) {
    return this.editionParticipantService.findOne(id);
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

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateEditionParticipantDto,
  ) {
    return this.editionParticipantService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.editionParticipantService.remove(id);
  }
}
