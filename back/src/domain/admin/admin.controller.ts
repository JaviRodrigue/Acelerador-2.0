import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';
import { AdminService } from './admin.service';
import { TeamProgressResponseDto } from './dto/team-progress-response.dto';
import { MentorAlertResponseDto } from './dto/mentor-alerts-response.dto';
import { UserParticipationResponseDto } from './dto/user-participation-response.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('team-progress')
  @ApiOperation({ summary: 'Visualiza el avance de todos los equipos activos' })
  async getTeamProgress(): Promise<TeamProgressResponseDto[]> {
    return this.adminService.getTeamProgress();
  }

  @Get('mentor-alerts')
  @ApiOperation({ summary: 'Visualiza todas las alertas registradas por mentores' })
  async getMentorAlerts(): Promise<MentorAlertResponseDto[]> {
    return this.adminService.getMentorAlerts();
  }

  @Get('user-participation')
  @ApiOperation({ summary: 'Visualiza la participación de usuarios en la edición activa' })
  async getUserParticipation(): Promise<UserParticipationResponseDto[]> {
    return this.adminService.getUserParticipation();
  }
}
