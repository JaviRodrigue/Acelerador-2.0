import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { FollowupService } from './followup.service';
import { CreateFollowupDto } from './dto/create-followup.dto';
import { UpdateFollowupDto } from './dto/update-followup.dto';

@Controller('followup')
export class FollowupController {
  constructor(private readonly followupService: FollowupService) {}

  @Post()
  create(@Body() createFollowupDto: CreateFollowupDto) {
    return this.followupService.create(createFollowupDto);
  }

  @Get()
  findAll() {
    return this.followupService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.followupService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateFollowupDto: UpdateFollowupDto,
  ) {
    return this.followupService.update(+id, updateFollowupDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.followupService.remove(+id);
  }
}
