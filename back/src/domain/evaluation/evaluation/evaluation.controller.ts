import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '../../../database/enums';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { EvaluationResponseDto } from './dto/evaluation-response.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { EvaluationService } from './evaluation.service';

@ApiTags('Evaluation')
@Controller('evaluation')
export class EvaluationController {
  constructor(private readonly evaluationService: EvaluationService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.JUDGE, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'El jurado registra una evaluación de un proyecto',
  })
  async create(
    @Body() dto: CreateEvaluationDto,
    @Request() req,
  ): Promise<EvaluationResponseDto> {
    return this.evaluationService.create(dto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.JUDGE)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lista todas las evaluaciones, filtrable por edición',
  })
  @ApiQuery({ name: 'editionId', required: false, type: String })
  async findAll(
    @Query('editionId') editionId?: string,
  ): Promise<EvaluationResponseDto[]> {
    return this.evaluationService.findAll(editionId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an evaluation by id' })
  findOne(@Param('id') id: string) {
    return this.evaluationService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an evaluation' })
  update(
    @Param('id') id: string,
    @Body() updateEvaluationDto: UpdateEvaluationDto,
  ) {
    return this.evaluationService.update(+id, updateEvaluationDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an evaluation' })
  remove(@Param('id') id: string) {
    return this.evaluationService.remove(+id);
  }
}
