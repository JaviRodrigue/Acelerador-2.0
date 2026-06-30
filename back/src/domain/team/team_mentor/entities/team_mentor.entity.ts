import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { EditionMentor } from '../../../edition/edition_mentor/entities/edition_mentor.entity';
import { Team } from '../../team/entities/team.entity';

@Entity('team_mentors')
@Unique('team_mentors_team_id_mentor_id_key', ['teamId', 'mentorId'])
export class TeamMentor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'mentor_id', type: 'uuid' })
  mentorId: string;

  @ManyToOne(() => Team, (team) => team.mentors, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'team_mentors_team_id_fkey',
  })
  team: Team;

  @ManyToOne(() => EditionMentor, (mentor) => mentor.teamAssignments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'mentor_id',
    foreignKeyConstraintName: 'team_mentors_mentor_id_fkey',
  })
  mentor: EditionMentor;
}
