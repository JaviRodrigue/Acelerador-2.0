import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EvaluationResult } from '../../../../database/enums';
import { Edition } from '../../../edition/edition/entities/edition.entity';
import { Project } from '../../../project/entities/project.entity';
import { User } from '../../../user/user/entities/user.entity';

@Entity('evaluations')
export class Evaluation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({ name: 'project_id', type: 'uuid' })
  projectId: string;

  @Column({ name: 'evaluator_id', type: 'uuid' })
  evaluatorId: string;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @Column({
    type: 'varchar',
    enum: EvaluationResult,
    enumName: 'evaluation_result',
    default: EvaluationResult.PENDING,
  })
  result: EvaluationResult;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.evaluations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @ManyToOne(() => User, (user) => user.evaluations)
  @JoinColumn({ name: 'evaluator_id' })
  evaluator: User;
}
