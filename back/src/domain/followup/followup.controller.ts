import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupStatusDto } from './dto/update-followup-status.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';
import { Followup } from './entities/followup.entity';

@ApiTags('Followup')
@Controller('followup')
@UseGuards(JwtAuthGuard)
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post('observation')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR, UserRole.NGO_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Registrar una observación de seguimiento sobre un equipo o participante',
  })
  @ApiBody({ type: CreateFollowupDto })
  @ApiResponse({ status: 201, description: 'Observación registrada' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o sin permisos' })
  @ApiResponse({ status: 401, description: 'No autenticado' })
  async registerObservation(
    @Request() req,
    @Body() dto: CreateFollowupDto,
  ): Promise<Followup> {
    return this.followupService.registerObservation(
      req.user.id,
      dto,
      req.user.roles,
      req.user.organizationId,
    );
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Listar observaciones de seguimiento filtradas por rol del usuario',
  })
  @ApiQuery({ name: 'teamId', required: false, type: String })
  async findAll(
    @Request() req,
    @Query('teamId') teamId?: string,
  ): Promise<FollowupResponseDto[]> {
    return this.followupService.findAll(
      req.user.id,
      req.user.roles,
      teamId,
      req.user.organizationId,
    );
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR, UserRole.NGO_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Cambiar el estado de una alerta crítica (admin o autor de la alerta)',
  })
  @ApiBody({ type: UpdateFollowupStatusDto })
  @ApiResponse({ status: 200, description: 'Estado actualizado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o sin permisos' })
  @ApiResponse({ status: 404, description: 'Seguimiento no encontrado' })
  async updateStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() dto: UpdateFollowupStatusDto,
  ): Promise<FollowupResponseDto> {
    return this.followupService.updateStatus(
      id,
      dto,
      req.user.id,
      req.user.roles,
    );
  }
}
