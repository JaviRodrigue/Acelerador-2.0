import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrganizationMemberService } from './organization_member.service';
import { CreateOrganizationMemberDto } from './dto/create-organization_member.dto';
import { UpdateOrganizationMemberDto } from './dto/update-organization_member.dto';
import { AssociateUserOrganizationDto } from './dto/associate-user-organization.dto';
import { OrganizationMemberResponseDto } from './dto/organization-member-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../../database/enums';

@ApiTags('Organization Member')
@Controller('organization-member')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class OrganizationMemberController {
  constructor(
    private readonly organizationMemberService: OrganizationMemberService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new organization member' })
  @ApiBody({ type: CreateOrganizationMemberDto })
  @ApiResponse({
    status: 201,
    description: 'Organization member created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(@Body() createOrganizationMemberDto: CreateOrganizationMemberDto) {
    return this.organizationMemberService.create(createOrganizationMemberDto);
  }

  @Get()
  @ApiOperation({ summary: 'Find all organization members' })
  @ApiResponse({
    status: 200,
    description: 'Organization members returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findAll() {
    return this.organizationMemberService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Find an organization member by ID' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Organization member ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Organization member returned successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Organization member not found' })
  findOne(@Param('id') id: string) {
    return this.organizationMemberService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an organization member' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Organization member ID',
  })
  @ApiBody({ type: UpdateOrganizationMemberDto })
  @ApiResponse({
    status: 200,
    description: 'Organization member updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  update(
    @Param('id') id: string,
    @Body() updateOrganizationMemberDto: UpdateOrganizationMemberDto,
  ) {
    return this.organizationMemberService.update(
      id,
      updateOrganizationMemberDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an organization member' })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Organization member ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Organization member deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  remove(@Param('id') id: string) {
    return this.organizationMemberService.remove(id);
  }

  @Post('associate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Associate a user to an organization (ADMIN)' })
  @ApiResponse({ status: 201, type: OrganizationMemberResponseDto })
  @ApiResponse({
    status: 409,
    description: 'User already associated to this organization',
  })
  async associateUser(
    @Body() dto: AssociateUserOrganizationDto,
  ): Promise<OrganizationMemberResponseDto> {
    return this.organizationMemberService.associateUser(dto);
  }
}
