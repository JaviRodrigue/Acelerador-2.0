import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { EditionParticipantService } from './edition_participant.service';
import { CreateEditionParticipantDto } from './dto/create-edition_participant.dto';
import { UpdateEditionParticipantDto } from './dto/update-edition_participant.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { MyParticipationStatusResponseDto } from './dto/my-participation-status-response.dto';

@Controller('edition-participant')
export class EditionParticipantController {
  constructor(private readonly editionParticipantService: EditionParticipantService) {}

  @Post()
  create(@Body() createEditionParticipantDto: CreateEditionParticipantDto) {
    return this.editionParticipantService.create(createEditionParticipantDto);
  }

  @Get()
  findAll() {
    return this.editionParticipantService.findAll();
  }

  @Get('my-status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene el estado de participación en la edición activa' })
  async getMyStatus(@Request() req): Promise<MyParticipationStatusResponseDto> {
    return this.editionParticipantService.findMyStatus(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.editionParticipantService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateEditionParticipantDto: UpdateEditionParticipantDto) {
    return this.editionParticipantService.update(+id, updateEditionParticipantDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.editionParticipantService.remove(+id);
  }
}
