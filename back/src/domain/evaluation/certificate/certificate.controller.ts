import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CertificateService } from './certificate.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '../../../database/enums';
import { CertificateResponseDto } from './dto/certificate-response.dto';
import { BulkCertificateDto } from './dto/bulk-certificate.dto';

@ApiTags('Certificate')
@Controller('certificate')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new certificate' })
  create(@Body() createCertificateDto: CreateCertificateDto) {
    return this.certificateService.create(createCertificateDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all certificates' })
  findAll() {
    return this.certificateService.findAll();
  }

  @Post('bulk')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'El admin emite diplomas en bloque para todos los participantes o mentores finalizados de una edición',
  })
  @ApiBody({ type: BulkCertificateDto })
  async issueBulk(
    @Body() dto: BulkCertificateDto,
  ): Promise<{ issued: number; skipped: number }> {
    return this.certificateService.issueBulk(dto);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my certificates' })
  async getMyCertificates(@Request() req): Promise<CertificateResponseDto[]> {
    return this.certificateService.findMyCertificates(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a certificate by id' })
  findOne(@Param('id') id: string) {
    return this.certificateService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a certificate' })
  update(
    @Param('id') id: string,
    @Body() updateCertificateDto: UpdateCertificateDto,
  ) {
    return this.certificateService.update(+id, updateCertificateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a certificate' })
  remove(@Param('id') id: string) {
    return this.certificateService.remove(+id);
  }
}
