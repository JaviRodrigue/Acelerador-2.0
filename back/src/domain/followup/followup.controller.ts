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
import { ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';
import { FollowupResponseDto } from './dto/followup-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/enums';
import { Followup } from './entities/followup.entity';

@Controller('followup')
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post()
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
  async registerObservation(
    @Request() req,
    @Body() dto: CreateFollowupDto,
  ): Promise<Followup> {
    return this.followupService.registerObservation(req.user.id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.followupService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateFollowupDto: UpdateFollowupDto,
  ) {
    return this.followupService.update(+id, updateFollowupDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.followupService.remove(+id);
  }
}
