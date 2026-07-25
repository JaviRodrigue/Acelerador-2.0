import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EditionMentor } from '../../../edition/edition_mentor/entities/edition_mentor.entity';
import { EditionParticipant } from '../../../edition/edition_participant/entities/edition_participant.entity';
import { EditionOrganization } from '../../../edition/edition_organization/entities/edition_organization.entity';
import { OrganizationMember } from '../../organization_member/entities/organization_member.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  type: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ default: true })
  active: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => OrganizationMember, (member) => member.organization)
  members: OrganizationMember[];

  @OneToMany(
    () => EditionParticipant,
    (participant) => participant.organization,
  )
  editionParticipants: EditionParticipant[];

  @OneToMany(() => EditionMentor, (mentor) => mentor.organization)
  editionMentors: EditionMentor[];

  @OneToMany(() => EditionOrganization, (eo) => eo.organization)
  editionOrganizations: EditionOrganization[];
}
