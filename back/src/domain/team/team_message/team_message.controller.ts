import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../../database/enums';
import { TeamMessageService } from './team_message.service';
import { CreateTeamMessageDto } from './dto/create-team-message.dto';
import { TeamMessageResponseDto } from './dto/team-message-response.dto';

@ApiTags('team-messages')
@ApiBearerAuth()
@Controller('team/:teamId/messages')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.MENTOR, UserRole.PARTICIPANT)
export class TeamMessageController {
  constructor(private readonly teamMessageService: TeamMessageService) {}

  @Get()
  @ApiOperation({ summary: 'Obtiene los mensajes del foro de un equipo' })
  @ApiParam({ name: 'teamId', type: String })
  async getMessages(
    @Param('teamId') teamId: string,
  ): Promise<TeamMessageResponseDto[]> {
    return this.teamMessageService.findByTeam(teamId);
  }

  @Post()
  @ApiOperation({ summary: 'Publica un mensaje en el foro del equipo' })
  @ApiParam({ name: 'teamId', type: String })
  async postMessage(
    @Param('teamId') teamId: string,
    @Body() dto: CreateTeamMessageDto,
    @Request() req,
  ): Promise<TeamMessageResponseDto> {
    return this.teamMessageService.create(teamId, req.user.id, dto);
  }
}
