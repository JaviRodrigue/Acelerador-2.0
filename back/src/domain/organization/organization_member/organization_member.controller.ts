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
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrganizationMemberService } from './organization_member.service';
import { CreateOrganizationMemberDto } from './dto/create-organization_member.dto';
import { UpdateOrganizationMemberDto } from './dto/update-organization_member.dto';
import { AssociateUserOrganizationDto } from './dto/associate-user-organization.dto';
import { OrganizationMemberResponseDto } from './dto/organization-member-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('organization-member')
export class OrganizationMemberController {
  constructor(
    private readonly organizationMemberService: OrganizationMemberService,
  ) {}

  @Post()
  create(@Body() createOrganizationMemberDto: CreateOrganizationMemberDto) {
    return this.organizationMemberService.create(createOrganizationMemberDto);
  }

  @Get()
  findAll() {
    return this.organizationMemberService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.organizationMemberService.findOne(id);
  }

  @Patch(':id')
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
