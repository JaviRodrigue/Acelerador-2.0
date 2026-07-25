import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Edition } from '../../edition/entities/edition.entity';
import { Organization } from '../../../organization/organization/entities/organization.entity';

@Entity('edition_organizations')
@Unique(['editionId', 'organizationId'])
export class EditionOrganization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({ name: 'organization_id', type: 'uuid' })
  organizationId: string;

  @ManyToOne(() => Edition, (edition) => edition.editionOrganizations, {
    onDelete: 'CASCADE',
  })
  edition: Edition;

  @ManyToOne(
    () => Organization,
    (organization) => organization.editionOrganizations,
    { onDelete: 'CASCADE' },
  )
  organization: Organization;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
