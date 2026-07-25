import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EditionStatus } from '../../../../database/enums';
import { Certificate } from '../../../evaluation/certificate/entities/certificate.entity';
import { Evaluation } from '../../../evaluation/evaluation/entities/evaluation.entity';
import { Project } from '../../../project/entities/project.entity';
import { Team } from '../../../team/team/entities/team.entity';
import { EditionMentor } from '../../edition_mentor/entities/edition_mentor.entity';
import { EditionParticipant } from '../../edition_participant/entities/edition_participant.entity';
import { EditionOrganization } from '../../edition_organization/entities/edition_organization.entity';
import { Milestone } from '../../milestone/entities/milestone.entity';

@Entity('editions')
export class Edition {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({
    type: 'enum',
    enum: EditionStatus,
    enumName: 'edition_status',
    default: EditionStatus.PLANNED,
  })
  status: EditionStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => Project, (project) => project.edition)
  projects: Project[];

  @OneToMany(() => Team, (team) => team.edition)
  teams: Team[];

  @OneToMany(() => EditionParticipant, (participant) => participant.edition)
  participants: EditionParticipant[];

  @OneToMany(() => EditionMentor, (mentor) => mentor.edition)
  mentors: EditionMentor[];

  @OneToMany(() => Evaluation, (evaluation) => evaluation.edition)
  evaluations: Evaluation[];

  @OneToMany(() => Certificate, (certificate) => certificate.edition)
  certificates: Certificate[];

  @OneToMany(() => Milestone, (milestone) => milestone.edition)
  milestones: Milestone[];

  @OneToMany(() => EditionOrganization, (eo) => eo.edition)
  editionOrganizations: EditionOrganization[];
}
