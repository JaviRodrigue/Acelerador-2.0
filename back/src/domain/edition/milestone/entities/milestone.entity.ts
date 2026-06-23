import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MilestoneStatus, MilestoneType } from '../../../../database/enums';
import { Edition } from '../../edition/entities/edition.entity';

@Entity('milestones')
@Index('milestones_edition_id_date_idx', ['editionId', 'date'])
export class Milestone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'date', type: 'date' })
  date: string;

  @Column({
    type: 'enum',
    enum: MilestoneType,
    enumName: 'milestone_type',
  })
  type: MilestoneType;

  @Column({
    type: 'enum',
    enum: MilestoneStatus,
    enumName: 'milestone_status',
    default: MilestoneStatus.PENDING,
  })
  status: MilestoneStatus;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.milestones, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'edition_id',
    foreignKeyConstraintName: 'milestones_edition_id_fkey',
  })
  edition: Edition;
}
