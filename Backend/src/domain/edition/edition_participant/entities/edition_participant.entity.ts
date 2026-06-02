import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ParticipantStatus } from '../../../../database/enums';
import { Organization } from '../../../organization/organization/entities/organization.entity';
import { TeamParticipant } from '../../../team/team_participant/entities/team_participant.entity';
import { User } from '../../../user/user/entities/user.entity';
import { Edition } from '../../edition/entities/edition.entity';

@Entity('edition_participants')
@Index(['editionId', 'userId'], { unique: true })
export class EditionParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @Column({
    type: 'enum',
    enum: ParticipantStatus,
    enumName: 'participant_status',
    default: ParticipantStatus.REGISTERED,
  })
  status: ParticipantStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.participants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;

  @ManyToOne(() => User, (user) => user.editionParticipants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(
    () => Organization,
    (organization) => organization.editionParticipants,
  )
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => TeamParticipant, (participant) => participant.participant)
  teamAssignments: TeamParticipant[];
}
