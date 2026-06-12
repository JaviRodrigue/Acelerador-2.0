import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProjectStatus } from '../../../database/enums';
import { Edition } from '../../edition/edition/entities/edition.entity';
import { Team } from '../../team/team/entities/team.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'varchar',
    enum: ProjectStatus,
    enumName: 'project_status',
    default: ProjectStatus.AVAILABLE,
  })
  status: ProjectStatus;

  @Column({ name: 'edition_id', type: 'uuid' })
  editionId: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => Edition, (edition) => edition.projects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'edition_id' })
  edition: Edition;

  @OneToOne(() => Team, (team) => team.project)
  team?: Team;
}
