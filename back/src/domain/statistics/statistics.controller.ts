import { Controller, Get } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { Public } from '../auth/decorators/public.decorator';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Statistics')
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all statistics' })
  findAll() {
    return this.statisticsService.findAll();
  }
}
