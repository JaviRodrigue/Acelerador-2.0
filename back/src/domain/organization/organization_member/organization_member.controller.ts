import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { OrganizationMemberService } from './organization_member.service';
import { CreateOrganizationMemberDto } from './dto/create-organization_member.dto';
import { UpdateOrganizationMemberDto } from './dto/update-organization_member.dto';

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
    return this.organizationMemberService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateOrganizationMemberDto: UpdateOrganizationMemberDto,
  ) {
    return this.organizationMemberService.update(
      +id,
      updateOrganizationMemberDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.organizationMemberService.remove(+id);
  }
}
