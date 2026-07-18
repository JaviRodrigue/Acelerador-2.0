import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { UpdateEditionStatusDto } from './dto/update-edition-status.dto';
import { EditionService } from './edition.service';
import { EditionInfoResponseDto } from './dto/edition-info-response.dto';
import { EditionDetailResponseDto } from './dto/edition-detail-response.dto';
import { EditionListQueryDto } from './dto/edition-list-query.dto';
import { PaginatedEditionResponseDto } from './dto/edition-list-response.dto';

@Controller('edition')
@UseGuards(JwtAuthGuard)
export class EditionController {
  constructor(private readonly editionService: EditionService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createEditionDto: CreateEditionDto) {
    return this.editionService.create(createEditionDto);
  }

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.editionService.findAll({
      status,
      search,
      from,
      to,
    });
  }

  @Get('current')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene la información de la edición activa' })
  async getCurrentEdition(@Request() req): Promise<EditionInfoResponseDto> {
    const edition = await this.editionService.findCurrentEdition();
    if (!edition) throw new NotFoundException('No hay una edición activa');
    return edition;
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get paginated edition history (ADMIN)' })
  @ApiResponse({ status: 200, type: PaginatedEditionResponseDto })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  getEditionHistory(@Query() query: EditionListQueryDto) {
    return this.editionService.findAllPaginated(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<EditionDetailResponseDto> {
    return this.editionService.findDetail(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Actualiza el estado de una edición siguiendo el ciclo de vida válido',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateEditionStatusDto,
  ) {
    return this.editionService.updateStatus(id, dto);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateEditionDto: UpdateEditionDto) {
    return this.editionService.update(id, updateEditionDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.editionService.remove(id);
  }
}
