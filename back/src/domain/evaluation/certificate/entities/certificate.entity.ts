import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CertificateType } from '../../../../database/enums';
import { Edition } from '../../../edition/edition/entities/edition.entity';
import { User } from '../../../user/user/entities/user.entity';

@Entity('certificates')
@Index(['userId', 'editionId', 'type'], { unique: true })
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @Column({
    type: 'varchar',
    enum: CertificateType,
    enumName: 'certificate_type',
  })
  type: CertificateType;

  @CreateDateColumn({ name: 'issued_at', type: 'timestamp' })
  issuedAt: Date;

  @ManyToOne(() => User, (user) => user.certificates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Edition, (edition) => edition.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;
}
