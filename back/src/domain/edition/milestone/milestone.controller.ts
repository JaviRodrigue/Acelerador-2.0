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
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { UpdateMilestoneDto } from './dto/update-milestone.dto';
import { UpdateMilestoneStatusDto } from './dto/update-milestone-status.dto';
import { MilestoneService } from './milestone.service';
import { MilestoneResponseDto } from './dto/milestone-response.dto';

@ApiTags('milestones')
@ApiBearerAuth()
@Controller('milestone')
@UseGuards(JwtAuthGuard)
export class MilestoneController {
  constructor(private readonly milestoneService: MilestoneService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createDto: CreateMilestoneDto) {
    return this.milestoneService.create(createDto);
  }

  @Get()
  findAll(@Query('editionId') editionId?: string) {
    return this.milestoneService.findAll(editionId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.milestoneService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'El admin marca un hito o entrega como completado' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMilestoneStatusDto,
  ) {
    return this.milestoneService.updateStatus(id, dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateDto: UpdateMilestoneDto) {
    return this.milestoneService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.milestoneService.remove(id);
  }

  @Get('edition/:editionId')
  @ApiOperation({
    summary: 'Obtiene todos los hitos y entregas de una edición',
  })
  @ApiParam({ name: 'editionId', type: String })
  async getByEdition(
    @Param('editionId') editionId: string,
  ): Promise<MilestoneResponseDto[]> {
    return this.milestoneService.findByEdition(editionId);
  }

  @Get('edition/:editionId/hitos')
  @ApiOperation({
    summary: 'Obtiene solo los hitos de referencia de una edición',
  })
  @ApiParam({ name: 'editionId', type: String })
  async getHitos(
    @Param('editionId') editionId: string,
  ): Promise<MilestoneResponseDto[]> {
    return this.milestoneService.findHitosByEdition(editionId);
  }

  @Get('edition/:editionId/entregas')
  @ApiOperation({ summary: 'Obtiene solo las entregas de una edición' })
  @ApiParam({ name: 'editionId', type: String })
  async getEntregas(
    @Param('editionId') editionId: string,
  ): Promise<MilestoneResponseDto[]> {
    return this.milestoneService.findEntregasByEdition(editionId);
  }
}
