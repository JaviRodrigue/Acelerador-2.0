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
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ActiveMentorResponseDto } from './dto/active-mentors-response.dto';

@ApiTags('Edition Mentor')
@Controller('edition-mentor')
@UseGuards(JwtAuthGuard)
export class EditionMentorController {
  constructor(private readonly editionMentorService: EditionMentorService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new edition mentor' })
  @ApiBody({ type: CreateEditionMentorDto })
  @ApiResponse({
    status: 201,
    description: 'Edition mentor created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createDto: CreateEditionMentorDto) {
    return this.editionMentorService.create(createDto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPANY_MANAGER, UserRole.NGO_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find all edition mentors' })
  @ApiQuery({ name: 'editionId', required: false, type: String })
  @ApiQuery({ name: 'organizationId', required: false, type: String })
  @ApiResponse({
    status: 200,
    description: 'Edition mentors returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll(
    @Query('editionId') editionId?: string,
    @Query('organizationId') organizationId?: string,
    @Request() req?,
  ) {
    return this.editionMentorService.findAll(
      editionId,
      organizationId,
      req?.user,
    );
  }

  @Get('active-edition')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene los mentores de la edición activa' })
  async getByActiveEdition(): Promise<ActiveMentorResponseDto[]> {
    return this.editionMentorService.findByActiveEdition();
  }

  @Get('past-approved-mentors')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPANY_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene mentores aprobados en ediciones anteriores' })
  @ApiQuery({ name: 'editionId', required: true, type: String })
  @ApiQuery({ name: 'organizationId', required: false, type: String })
  async getPastApprovedMentors(
    @Query('editionId') editionId: string,
    @Query('organizationId') organizationId?: string,
    @Request() req?: any,
  ) {
    const orgId = req?.user?.roles?.[0] === UserRole.COMPANY_MANAGER ? req.user.organizationId : organizationId;
    return this.editionMentorService.findPastApprovedMentors(editionId, orgId);
  }

  @Post('bulk-add-past-mentors')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COMPANY_MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Agrega múltiples mentores de ediciones anteriores directamente como aprobados' })
  async bulkAddPastMentors(
    @Body() body: { editionId: string; userIds: string[]; organizationId?: string },
    @Request() req?: any,
  ) {
    const orgId = req?.user?.roles?.[0] === UserRole.COMPANY_MANAGER ? req.user.organizationId : body.organizationId;
    return this.editionMentorService.bulkAddPastMentors(body.editionId, body.userIds, orgId);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Find an edition mentor by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Edition mentor ID' })
  @ApiResponse({
    status: 200,
    description: 'Edition mentor returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Edition mentor not found' })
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
    const userRoles: string[] = req.user.roles ?? [];
    const effectiveRole =
      userRoles.includes(UserRole.ADMIN)
        ? UserRole.ADMIN
        : userRoles.includes(UserRole.COMPANY_MANAGER)
          ? UserRole.COMPANY_MANAGER
          : userRoles[0];
    return this.editionMentorService.updateMentorStatus(
      id,
      dto,
      effectiveRole,
    );
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an edition mentor' })
  @ApiParam({ name: 'id', type: String, description: 'Edition mentor ID' })
  @ApiBody({ type: UpdateEditionMentorDto })
  @ApiResponse({
    status: 200,
    description: 'Edition mentor updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(@Param('id') id: string, @Body() updateDto: UpdateEditionMentorDto) {
    return this.editionMentorService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an edition mentor' })
  @ApiParam({ name: 'id', type: String, description: 'Edition mentor ID' })
  @ApiResponse({
    status: 200,
    description: 'Edition mentor deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.editionMentorService.remove(id);
  }
}
