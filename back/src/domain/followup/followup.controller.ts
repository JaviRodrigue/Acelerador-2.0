import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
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
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';
import { Followup } from './entities/followup.entity';

@ApiTags('Followup')
@Controller('followup')
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new followup' })
  @ApiBody({ type: CreateFollowupDto })
  @ApiResponse({ status: 201, description: 'Followup created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createFollowupDto: CreateFollowupDto) {
    return this.followupService.create(createFollowupDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lista followups. Filtrar por teamId con query param opcional.',
  })
  @ApiQuery({ name: 'teamId', required: false, type: String })
  async findAll(
    @Query('teamId') teamId?: string,
  ): Promise<FollowupResponseDto[]> {
    return this.followupService.findAll(teamId);
  }

  @Post('observation')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'El mentor registra una observación de seguimiento sobre su equipo',
  })
  @ApiBody({ type: CreateFollowupDto })
  async registerObservation(
    @Request() req,
    @Body() dto: CreateFollowupDto,
  ): Promise<Followup> {
    return this.followupService.registerObservation(req.user.id, dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find a followup by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Followup ID' })
  @ApiResponse({ status: 200, description: 'Followup returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Followup not found' })
  findOne(@Param('id') id: string) {
    return this.followupService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MENTOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a followup' })
  @ApiParam({ name: 'id', type: String, description: 'Followup ID' })
  @ApiBody({ type: UpdateFollowupDto })
  @ApiResponse({ status: 200, description: 'Followup updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(
    @Param('id') id: string,
    @Body() updateFollowupDto: UpdateFollowupDto,
  ) {
    return this.followupService.update(+id, updateFollowupDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a followup' })
  @ApiParam({ name: 'id', type: String, description: 'Followup ID' })
  @ApiResponse({ status: 200, description: 'Followup deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.followupService.remove(+id);
  }
}
