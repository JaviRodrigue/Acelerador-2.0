import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { ParticipantStatus } from '../../../../database/enums';
import { Organization } from '../../../organization/organization/entities/organization.entity';
import { TeamParticipant } from '../../../team/team_participant/entities/team_participant.entity';
import { User } from '../../../user/user/entities/user.entity';
import { Edition } from '../../edition/entities/edition.entity';

@Entity('edition_participants')
@Unique('edition_participants_edition_id_user_id_key', ['editionId', 'userId'])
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

  @Column({ name: 'observations', type: 'text', nullable: true })
  observations?: string | null;

  @Column({ name: 'attendance', type: 'varchar', nullable: true })
  attendance?: string | null;

  @Column({ name: 'participation', type: 'varchar', nullable: true })
  participation?: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.participants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'edition_id',
    foreignKeyConstraintName: 'edition_participants_edition_id_fkey',
  })
  edition: Edition;

  @ManyToOne(() => User, (user) => user.editionParticipants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'edition_participants_user_id_fkey',
  })
  user: User;

  @ManyToOne(
    () => Organization,
    (organization) => organization.editionParticipants,
  )
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'edition_participants_organization_id_fkey',
  })
  organization: Organization;

  @OneToMany(() => TeamParticipant, (participant) => participant.participant)
  teamAssignments: TeamParticipant[];
}
