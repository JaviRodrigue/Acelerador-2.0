import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EditionService } from './edition.service';
import { EditionController } from './edition.controller';
import { Edition } from './entities/edition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Edition])],
  controllers: [EditionController],
  providers: [EditionService],
})
export class EditionModule {}
