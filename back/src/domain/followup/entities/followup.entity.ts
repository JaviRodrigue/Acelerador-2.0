import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EditionMentor } from '../../edition/edition_mentor/entities/edition_mentor.entity';
import { Team } from '../../team/team/entities/team.entity';

@Entity('followups')
export class Followup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'mentor_id', type: 'uuid' })
  mentorId: string;

  @Column({ type: 'text', nullable: true })
  observations?: string;

  @Column({ type: 'text', nullable: true })
  alerts?: string;

  @Column({ name: 'participation_level' })
  participationLevel: string;

  @Column()
  attendance: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Team, (team) => team.followups, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'followups_team_id_fkey',
  })
  team: Team;

  @ManyToOne(() => EditionMentor, (mentor) => mentor.followups)
  @JoinColumn({
    name: 'mentor_id',
    foreignKeyConstraintName: 'followups_mentor_id_fkey',
  })
  mentor: EditionMentor;
}
