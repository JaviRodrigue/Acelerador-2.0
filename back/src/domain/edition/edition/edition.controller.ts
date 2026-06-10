import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { EditionService } from './edition.service';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { EditionListQueryDto } from './dto/edition-list-query.dto';
import { PaginatedEditionResponseDto } from './dto/edition-list-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('edition')
export class EditionController {
  constructor(private readonly editionService: EditionService) {}

  @Post()
  create(@Body() createEditionDto: CreateEditionDto) {
    return this.editionService.create(createEditionDto);
  }

  @Get()
  findAll() {
    return this.editionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.editionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEditionDto: UpdateEditionDto) {
    return this.editionService.update(+id, updateEditionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.editionService.remove(+id);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get paginated edition history (ADMIN)' })
  @ApiResponse({ status: 200, type: PaginatedEditionResponseDto })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  getEditionHistory(@Query() query: EditionListQueryDto) {
    return this.editionService.findAllPaginated(query);
  }
}
