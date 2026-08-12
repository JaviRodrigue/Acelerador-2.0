import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  ForbiddenException,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';
import { AdminService } from './admin.service';
import { TeamProgressResponseDto } from './dto/team-progress-response.dto';
import { MentorAlertResponseDto } from './dto/mentor-alerts-response.dto';
import { UserParticipationResponseDto } from './dto/user-participation-response.dto';
import { EnrollMentorDto } from './dto/enroll-mentor.dto';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import {
  OngReportResponseDto,
  CompanyReportResponseDto,
} from './dto/organization-report-response.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.NGO_MANAGER)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('team-progress')
  @ApiOperation({ summary: 'Visualiza el avance de equipos' })
  getTeamProgress(
    @Query('editionId') editionId?: string,
  ): Promise<TeamProgressResponseDto[]> {
    return this.adminService.getTeamProgress(editionId);
  }

  @Get('mentor-alerts')
  @ApiOperation({
    summary: 'Visualiza todas las alertas registradas por mentores',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filtrar por estado (PENDING | IN_REVIEW | RESOLVED)',
  })
  getMentorAlerts(
    @Query('status') status?: string,
  ): Promise<MentorAlertResponseDto[]> {
    return this.adminService.getMentorAlerts(status);
  }

  @Get('user-participation')
  @ApiOperation({
    summary: 'Visualiza la participación de usuarios',
  })
  getUserParticipation(
    @Query('editionId') editionId?: string,
  ): Promise<UserParticipationResponseDto[]> {
    return this.adminService.getUserParticipation(editionId);
  }

  @Post('enroll-mentor')
  @Roles(UserRole.ADMIN, UserRole.NGO_MANAGER, UserRole.COMPANY_MANAGER)
  @ApiOperation({
    summary: 'Inscribe a un nuevo mentor a través de una Empresa, ONG o Admin',
  })
  enrollMentor(
    @Body() dto: EnrollMentorDto,
    @Req() req: { user: AuthenticatedUser },
  ): Promise<any> {
    const user = req.user;

    // Authorization check:
    // If NOT a global ADMIN, they must belong to the organization they are trying to enroll in.
    if (!user.roles.includes(UserRole.ADMIN)) {
      if (user.organizationId !== dto.organizationId) {
        throw new ForbiddenException(
          'You can only enroll employees in your own organization',
        );
      }
    }

    return this.adminService.enrollMentor(dto);
  }

  @Get('ong-report')
  @ApiOperation({
    summary:
      'Reporte de ONGs participantes con cantidad de alumnos por estado',
  })
  @ApiQuery({ name: 'editionId', required: true, type: String })
  async getOngReport(
    @Query('editionId') editionId: string,
  ): Promise<OngReportResponseDto[]> {
    return this.adminService.getOngReport(editionId);
  }

  @Get('company-report')
  @ApiOperation({
    summary:
      'Reporte de empresas participantes con cantidad de mentores por estado',
  })
  @ApiQuery({ name: 'editionId', required: true, type: String })
  async getCompanyReport(
    @Query('editionId') editionId: string,
  ): Promise<CompanyReportResponseDto[]> {
    return this.adminService.getCompanyReport(editionId);
  }
}
