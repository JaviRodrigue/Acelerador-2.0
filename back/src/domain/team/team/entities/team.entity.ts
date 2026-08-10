import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TeamStatus } from '../../../../database/enums';
import { Edition } from '../../../edition/edition/entities/edition.entity';
import { Followup } from '../../../followup/entities/followup.entity';
import { Project } from '../../../project/entities/project.entity';
import { TeamMentor } from '../../team_mentor/entities/team_mentor.entity';
import { TeamParticipant } from '../../team_participant/entities/team_participant.entity';
import { TeamMessage } from '../../team_message/entities/team_message.entity';
import { TeamMilestone } from '../../team_milestone/entities/team_milestone.entity';

@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: TeamStatus,
    enumName: 'team_status',
    default: TeamStatus.FORMING,
  })
  status: TeamStatus;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({ name: 'project_id', type: 'uuid', nullable: true, unique: true })
  projectId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.teams, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'edition_id',
    foreignKeyConstraintName: 'teams_edition_id_fkey',
  })
  edition: Edition;

  @OneToOne(() => Project, (project) => project.team, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({
    name: 'project_id',
    foreignKeyConstraintName: 'teams_project_id_fkey',
  })
  project?: Project;

  @OneToMany(() => TeamParticipant, (participant) => participant.team)
  participants: TeamParticipant[];

  @OneToMany(() => TeamMentor, (mentor) => mentor.team)
  mentors: TeamMentor[];

  @OneToMany(() => Followup, (followup) => followup.team)
  followups: Followup[];

  @OneToMany(() => TeamMessage, (message) => message.team)
  messages: TeamMessage[];

  @OneToMany(() => TeamMilestone, (milestone) => milestone.team)
  teamMilestones: TeamMilestone[];
}

export { TeamStatus };
