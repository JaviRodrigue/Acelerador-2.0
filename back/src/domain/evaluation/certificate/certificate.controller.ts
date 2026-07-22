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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CertificateService } from './certificate.service';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CertificateResponseDto } from './dto/certificate-response.dto';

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
