import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Team } from '../../team/entities/team.entity';
import { User } from '../../../user/user/entities/user.entity';

@Entity('team_messages')
export class TeamMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'text' })
  content: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Team, (team) => team.messages, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'team_messages_team_id_fkey',
  })
  team: Team;

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'team_messages_user_id_fkey',
  })
  user: User;
}
