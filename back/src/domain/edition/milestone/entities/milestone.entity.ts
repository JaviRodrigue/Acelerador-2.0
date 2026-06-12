import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MilestoneStatus, MilestoneType } from '../../../../database/enums';
import { Edition } from '../../edition/entities/edition.entity';

@Entity('milestones')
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
    type: 'varchar',
    enum: MilestoneType,
  })
  type: MilestoneType;

  @Column({
    type: 'varchar',
    enum: MilestoneStatus,
    default: MilestoneStatus.PENDING,
  })
  status: MilestoneStatus;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.milestones, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;
}
