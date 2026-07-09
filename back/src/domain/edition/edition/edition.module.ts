import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Edition } from './entities/edition.entity';
import { TeamModule } from '../../team/team/team.module';
import { EditionController } from './edition.controller';
import { EditionService } from './edition.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Edition]),
    forwardRef(() => TeamModule),
  ],
  controllers: [EditionController],
  providers: [EditionService],
  exports: [EditionService],
})
export class EditionModule {}
