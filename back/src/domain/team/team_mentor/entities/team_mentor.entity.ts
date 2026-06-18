import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EditionMentor } from '../../../edition/edition_mentor/entities/edition_mentor.entity';
import { Team } from '../../team/entities/team.entity';

@Entity('team_mentors')
@Index(['teamId', 'mentorId'], { unique: true })
export class TeamMentor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'mentor_id', type: 'uuid' })
  mentorId: string;

  @ManyToOne(() => Team, (team) => team.mentors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @ManyToOne(() => EditionMentor, (mentor) => mentor.teamAssignments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mentor_id' })
  mentor: EditionMentor;
}
