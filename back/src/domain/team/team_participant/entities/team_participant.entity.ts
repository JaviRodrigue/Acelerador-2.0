import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { EditionParticipant } from '../../../edition/edition_participant/entities/edition_participant.entity';
import { Team } from '../../team/entities/team.entity';

@Entity('team_participants')
@Unique('team_participants_team_id_participant_id_key', [
  'teamId',
  'participantId',
])
export class TeamParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'team_id', type: 'uuid' })
  teamId: string;

  @Column({ name: 'participant_id', type: 'uuid' })
  participantId: string;

  @ManyToOne(() => Team, (team) => team.participants, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'team_id',
    foreignKeyConstraintName: 'team_participants_team_id_fkey',
  })
  team: Team;

  @ManyToOne(
    () => EditionParticipant,
    (participant) => participant.teamAssignments,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({
    name: 'participant_id',
    foreignKeyConstraintName: 'team_participants_participant_id_fkey',
  })
  participant: EditionParticipant;
}
