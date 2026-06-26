import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from '../../../user/user/entities/user.entity';
import { Organization } from '../../organization/entities/organization.entity';

@Entity('organization_members')
@Unique('organization_members_organization_id_user_id_key', [
  'organizationId',
  'userId',
])
export class OrganizationMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'job_title', nullable: true })
  jobTitle: string;

  @Column()
  role: string;

  @Column({ default: true })
  active: boolean;

  @ManyToOne(() => Organization, (organization) => organization.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'organization_members_organization_id_fkey',
  })
  organization: Organization;

  @ManyToOne(() => User, (user) => user.organizationMembers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'organization_members_user_id_fkey',
  })
  user: User;
}
