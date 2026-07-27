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
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { Public } from '../../auth/decorators/public.decorator';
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

@ApiTags('Edition')
@Controller('edition')
@UseGuards(JwtAuthGuard)
export class EditionController {
  constructor(private readonly editionService: EditionService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new edition' })
  @ApiBody({ type: CreateEditionDto })
  @ApiResponse({ status: 201, description: 'Edition created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createEditionDto: CreateEditionDto) {
    return this.editionService.create(createEditionDto);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find all editions' })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: String })
  @ApiQuery({ name: 'to', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Editions returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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

  @Public()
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find an edition by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Edition ID' })
  @ApiResponse({ status: 200, description: 'Edition returned successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Edition not found' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an edition' })
  @ApiParam({ name: 'id', type: String, description: 'Edition ID' })
  @ApiBody({ type: UpdateEditionDto })
  @ApiResponse({ status: 200, description: 'Edition updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(@Param('id') id: string, @Body() updateEditionDto: UpdateEditionDto) {
    return this.editionService.update(id, updateEditionDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an edition' })
  @ApiParam({ name: 'id', type: String, description: 'Edition ID' })
  @ApiResponse({ status: 200, description: 'Edition deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.editionService.remove(id);
  }
}
