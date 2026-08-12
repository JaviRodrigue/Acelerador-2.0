import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Team } from '../../team/entities/team.entity';
import { Milestone } from '../../../edition/milestone/entities/milestone.entity';

export enum TeamMilestoneStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  APPROVED = 'APPROVED',
  OBSERVED = 'OBSERVED',
}

@Entity('team_milestones')
export class TeamMilestone {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'milestone_id', type: 'uuid' })
  milestoneId: string;

  @Column({ name: 'delivery_link', type: 'text', nullable: true })
  deliveryLink: string;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ name: 'review_comment', type: 'text', nullable: true })
  reviewComment: string | null;

  @Column({
    type: 'enum',
    enum: TeamMilestoneStatus,
    enumName: 'team_milestone_status',
    default: TeamMilestoneStatus.PENDING,
  })
  status: TeamMilestoneStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ManyToOne(() => Team, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'team_milestones_team_id_fkey',
  })
  team: Team;

  @ManyToOne(() => Milestone, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'milestone_id',
    foreignKeyConstraintName: 'team_milestones_milestone_id_fkey',
  })
  milestone: Milestone;
}
