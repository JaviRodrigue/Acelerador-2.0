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
  Request,
} from '@nestjs/common';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateEditionMentorDto } from './dto/create-edition_mentor.dto';
import { UpdateEditionMentorDto } from './dto/update-edition_mentor.dto';
import { UpdateMentorStatusDto } from './dto/update-mentor-status.dto';
import { EditionMentorService } from './edition_mentor.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ActiveMentorResponseDto } from './dto/active-mentors-response.dto';

@Controller('edition-mentor')
@UseGuards(JwtAuthGuard)
export class EditionMentorController {
  constructor(private readonly editionMentorService: EditionMentorService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createDto: CreateEditionMentorDto) {
    return this.editionMentorService.create(createDto);
  }

  @Get()
  findAll(@Query('editionId') editionId?: string) {
    return this.editionMentorService.findAll(editionId);
  }

  @Get('active-edition')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene los mentores de la edición activa' })
  async getByActiveEdition(): Promise<ActiveMentorResponseDto[]> {
    return this.editionMentorService.findByActiveEdition();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.editionMentorService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPANY_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualiza el estado de un mentor en la edición' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMentorStatusDto,
    @Request() req,
  ) {
    return this.editionMentorService.updateMentorStatus(
      id,
      dto,
      req.user.roles[0],
    );
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateDto: UpdateEditionMentorDto) {
    return this.editionMentorService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.editionMentorService.remove(id);
  }
}
