import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Certificate } from '../../../evaluation/certificate/entities/certificate.entity';
import { Evaluation } from '../../../evaluation/evaluation/entities/evaluation.entity';
import { EditionMentor } from '../../../edition/edition_mentor/entities/edition_mentor.entity';
import { EditionParticipant } from '../../../edition/edition_participant/entities/edition_participant.entity';
import { OrganizationMember } from '../../../organization/organization_member/entities/organization_member.entity';
import { UserRole } from '../../user_role/entities/user_role.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  @Column({ name: 'phone', nullable: true })
  phone: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl?: string;

  @Column({
    name: 'refresh_token',
    select: false,
    nullable: true,
  })
  refreshToken?: string;

  @Column({
    name: 'refresh_token_expires_at',
    type: 'timestamptz',
    select: false,
    nullable: true,
  })
  refreshTokenExpiresAt?: Date;
  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => UserRole, (userRole) => userRole.user)
  userRoles: UserRole[];

  @OneToMany(() => OrganizationMember, (member) => member.user)
  organizationMembers: OrganizationMember[];

  @OneToMany(() => EditionParticipant, (participant) => participant.user)
  editionParticipants: EditionParticipant[];

  @OneToMany(() => EditionMentor, (mentor) => mentor.user)
  editionMentors: EditionMentor[];

  @OneToMany(() => Evaluation, (evaluation) => evaluation.evaluator)
  evaluations: Evaluation[];

  @OneToMany(() => Certificate, (certificate) => certificate.user)
  certificates: Certificate[];
}
