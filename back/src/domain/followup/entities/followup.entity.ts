import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FollowupCategory, FollowupStatus } from '../../../database/enums';
import { Team } from '../../team/team/entities/team.entity';
import { User } from '../../user/user/entities/user.entity';

@Entity('followups')
export class Followup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid', nullable: true })
  teamId?: string | null;

  @Column({ name: 'author_id', type: 'uuid' })
  authorId: string;

  @Column({ name: 'participant_id', type: 'uuid', nullable: true })
  participantId?: string | null;

  @Column({ name: 'milestone_id', type: 'uuid', nullable: true })
  milestoneId?: string | null;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', nullable: true })
  title: string | null;

  @Column({
    type: 'enum',
    enum: FollowupCategory,
    enumName: 'followup_category',
    default: FollowupCategory.OBSERVACION_GENERAL,
  })
  category: FollowupCategory;

  @Column({ name: 'is_alert', type: 'boolean', default: false })
  isAlert: boolean;

  @Column({
    type: 'enum',
    enum: FollowupStatus,
    enumName: 'followup_status',
    default: FollowupStatus.PENDING,
  })
  status: FollowupStatus;

  @Column({ name: 'resolved_by', type: 'uuid', nullable: true })
  resolvedById?: string | null;

  @Column({ name: 'resolution_comment', type: 'text', nullable: true })
  resolutionComment?: string | null;

  @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
  resolvedAt?: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Team, (team) => team.followups, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'followups_team_id_fkey',
  })
  team?: Team | null;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({
    name: 'author_id',
    foreignKeyConstraintName: 'followups_author_id_fkey',
  })
  author: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: 'participant_id',
    foreignKeyConstraintName: 'followups_participant_id_fkey',
  })
  participant?: User | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: 'resolved_by',
    foreignKeyConstraintName: 'followups_resolved_by_fkey',
  })
  resolvedBy?: User | null;
}
