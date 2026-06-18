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

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Team, (team) => team.followups, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @ManyToOne(() => EditionMentor, (mentor) => mentor.followups)
  @JoinColumn({ name: 'mentor_id' })
  mentor: EditionMentor;
}
