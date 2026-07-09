import { Controller, Get } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { Public } from '../auth/decorators/public.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Statistics')
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Public()
  @Get()
  findAll() {
    return this.statisticsService.findAll();
  }
}
