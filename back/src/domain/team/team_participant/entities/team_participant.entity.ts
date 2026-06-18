import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EditionParticipant } from '../../../edition/edition_participant/entities/edition_participant.entity';
import { Team } from '../../team/entities/team.entity';

@Entity('team_participants')
@Index(['teamId', 'participantId'], { unique: true })
export class TeamParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'participant_id', type: 'uuid' })
  participantId: string;

  @ManyToOne(() => Team, (team) => team.participants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @ManyToOne(
    () => EditionParticipant,
    (participant) => participant.teamAssignments,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'participant_id' })
  participant: EditionParticipant;
}
