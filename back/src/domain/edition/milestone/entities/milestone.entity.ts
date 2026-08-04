import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Edition } from '../../edition/entities/edition.entity';

export enum MilestoneType {
  REFERENCE = 'REFERENCE',
  DELIVERABLE = 'DELIVERABLE',
}

export enum MilestoneStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

@Entity('milestones')
export class Milestone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'enum', enum: MilestoneType, enumName: 'milestone_type' })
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

  @ManyToOne(() => Edition, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'edition_id',
    foreignKeyConstraintName: 'milestones_edition_id_fkey',
  })
  edition: Edition;

  @OneToMany('TeamMilestone', 'milestone')
  teamMilestones: any[];
}
