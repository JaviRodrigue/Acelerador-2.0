import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluationService } from './evaluation.service';
import { EvaluationController } from './evaluation.controller';
import { Evaluation } from './entities/evaluation.entity';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { Project } from '../../project/entities/project.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Evaluation, Edition, Project])],
  controllers: [EvaluationController],
  providers: [EvaluationService],
})
export class EvaluationModule {}
