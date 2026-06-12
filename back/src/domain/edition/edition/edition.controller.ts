import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { EditionService } from './edition.service';
import { CreateEditionDto } from './dto/create-edition.dto';
import { UpdateEditionDto } from './dto/update-edition.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { EditionInfoResponseDto } from './dto/edition-info-response.dto';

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

  @Get('current')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene la información de la edición activa' })
  async getCurrentEdition(@Request() req): Promise<EditionInfoResponseDto> {
    const edition = await this.editionService.findCurrentEdition();
    if (!edition) throw new NotFoundException('No hay una edición activa');
    return edition;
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
}
