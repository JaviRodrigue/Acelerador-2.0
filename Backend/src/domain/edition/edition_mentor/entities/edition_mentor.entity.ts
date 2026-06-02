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
import { MentorStatus } from '../../../../database/enums';
import { Followup } from '../../../followup/entities/followup.entity';
import { Organization } from '../../../organization/organization/entities/organization.entity';
import { TeamMentor } from '../../../team/team_mentor/entities/team_mentor.entity';
import { User } from '../../../user/user/entities/user.entity';
import { Edition } from '../../edition/entities/edition.entity';

@Entity('edition_mentors')
@Index(['editionId', 'userId'], { unique: true })
export class EditionMentor {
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
    enum: MentorStatus,
    enumName: 'mentor_status',
    default: MentorStatus.REGISTERED,
  })
  status: MentorStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.mentors, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;

  @ManyToOne(() => User, (user) => user.editionMentors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Organization, (organization) => organization.editionMentors)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => TeamMentor, (mentor) => mentor.mentor)
  teamAssignments: TeamMentor[];

  @OneToMany(() => Followup, (followup) => followup.mentor)
  followups: Followup[];
}
