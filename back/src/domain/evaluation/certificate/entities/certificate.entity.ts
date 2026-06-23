import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { CertificateType } from '../../../../database/enums';
import { Edition } from '../../../edition/edition/entities/edition.entity';
import { User } from '../../../user/user/entities/user.entity';

@Entity('certificates')
@Unique('certificates_user_id_edition_id_type_key', [
  'userId',
  'editionId',
  'type',
])
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({
    type: 'enum',
    enum: CertificateType,
    enumName: 'certificate_type',
  })
  type: CertificateType;

  @CreateDateColumn({ name: 'issued_at', type: 'timestamptz' })
  issuedAt: Date;

  @ManyToOne(() => User, (user) => user.certificates, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'certificates_user_id_fkey',
  })
  user: User;

  @ManyToOne(() => Edition, (edition) => edition.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'edition_id',
    foreignKeyConstraintName: 'certificates_edition_id_fkey',
  })
  edition: Edition;
}
