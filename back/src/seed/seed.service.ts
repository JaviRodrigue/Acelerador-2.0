import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../domain/user/user/entities/user.entity';
import { Role } from '../domain/user/role/entities/role.entity';
import { UserRole } from '../domain/user/user_role/entities/user_role.entity';
import { Organization } from '../domain/organization/organization/entities/organization.entity';
import { OrganizationMember } from '../domain/organization/organization_member/entities/organization_member.entity';
import { Edition } from '../domain/edition/edition/entities/edition.entity';
import { EditionParticipant } from '../domain/edition/edition_participant/entities/edition_participant.entity';
import { EditionMentor } from '../domain/edition/edition_mentor/entities/edition_mentor.entity';
import { Project } from '../domain/project/entities/project.entity';
import { Team } from '../domain/team/team/entities/team.entity';
import { TeamParticipant } from '../domain/team/team_participant/entities/team_participant.entity';
import { TeamMentor } from '../domain/team/team_mentor/entities/team_mentor.entity';
import { Milestone } from '../domain/edition/milestone/entities/milestone.entity';
import { Certificate } from '../domain/evaluation/certificate/entities/certificate.entity';
import {
  UserRole as UserRoleEnum,
  EditionStatus,
  ProjectStatus,
  TeamStatus,
  ParticipantStatus,
  MentorStatus,
  OrganizationMemberRole,
  MilestoneType,
  MilestoneStatus,
  CertificateType,
} from '../database/enums';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
    @InjectRepository(Organization)
    private readonly orgRepository: Repository<Organization>,
    @InjectRepository(OrganizationMember)
    private readonly orgMemberRepository: Repository<OrganizationMember>,
    @InjectRepository(Edition)
    private readonly editionRepository: Repository<Edition>,
    @InjectRepository(EditionParticipant)
    private readonly editionParticipantRepository: Repository<EditionParticipant>,
    @InjectRepository(EditionMentor)
    private readonly editionMentorRepository: Repository<EditionMentor>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(TeamParticipant)
    private readonly teamParticipantRepository: Repository<TeamParticipant>,
    @InjectRepository(TeamMentor)
    private readonly teamMentorRepository: Repository<TeamMentor>,
    @InjectRepository(Milestone)
    private readonly milestoneRepository: Repository<Milestone>,
    @InjectRepository(Certificate)
    private readonly certificateRepository: Repository<Certificate>,
  ) {}

  async onApplicationBootstrap() {
    const seedEditionExists = await this.editionRepository.findOne({
      where: { name: 'Acelerador 2026' },
    });

    const password = await bcrypt.hash('12345678', 10);

    // ponytail: seed data for demo — all create or skip if already exists

    // ---- ROLES ----
    const allRoleNames: UserRoleEnum[] = [
      UserRoleEnum.ADMIN,
      UserRoleEnum.PARTICIPANT,
      UserRoleEnum.MENTOR,
      UserRoleEnum.NGO_MANAGER,
      UserRoleEnum.COMPANY_MANAGER,
      UserRoleEnum.JUDGE,
    ];
    const roles: Record<string, Role> = {};
    for (const name of allRoleNames) {
      let role = await this.roleRepository.findOne({ where: { name } });
      if (!role) {
        role = this.roleRepository.create({ name });
        role = await this.roleRepository.save(role);
      }
      roles[name] = role;
    }

    // ---- ORGANIZATIONS ----
    const orgData = [
      {
        name: 'TechSolidaria',
        type: 'NGO',
        description: 'ONG de tecnología para el desarrollo social',
      },
      {
        name: 'EcoVida',
        type: 'NGO',
        description: 'ONG enfocada en sostenibilidad y medio ambiente',
      },
      {
        name: 'InnovaEduca',
        type: 'EDUCATIONAL_INSTITUTION',
        description: 'Institución educativa innovadora',
      },
      {
        name: 'DataForGood',
        type: 'COMPANY',
        description: 'Empresa de datos con impacto social',
      },
      {
        name: 'Fundación Futuro Verde',
        type: 'NGO',
        description: 'ONG de educación ambiental y desarrollo sustentable',
      },
      {
        name: 'Red Solidaria',
        type: 'NGO',
        description: 'ONG de desarrollo comunitario y acción social',
      },
      {
        name: 'InnovaTech',
        type: 'COMPANY',
        description: 'Empresa de tecnología e innovación social',
      },
      {
        name: 'VerdeCorp',
        type: 'COMPANY',
        description: 'Empresa de economía sustentable',
      },
      {
        name: 'Universidad del Sur',
        type: 'EDUCATIONAL_INSTITUTION',
        description: 'Universidad con enfoque en innovación social',
      },
    ];
    const orgMap: Record<string, Organization> = {};
    for (const d of orgData) {
      let org = await this.orgRepository.findOne({ where: { name: d.name } });
      if (!org) {
        org = this.orgRepository.create(d);
        org = await this.orgRepository.save(org);
      }
      orgMap[d.name] = org;
    }

    // ---- USERS ----
    interface UserSeed {
      firstName: string;
      lastName: string;
      email: string;
      role: UserRoleEnum;
    }
    const usersSeed: UserSeed[] = [
      {
        firstName: 'Admin',
        lastName: 'Test',
        email: 'admin.test@gmail.com',
        role: UserRoleEnum.ADMIN,
      },
      {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'María',
        lastName: 'García',
        email: 'maria.garcia@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Carlos',
        lastName: 'López',
        email: 'carlos.lopez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Ana',
        lastName: 'Martínez',
        email: 'ana.martinez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Pedro',
        lastName: 'Rodríguez',
        email: 'pedro.rodriguez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Lucía',
        lastName: 'Hernández',
        email: 'lucia.hernandez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Santiago',
        lastName: 'Díaz',
        email: 'santiago.diaz@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Camila',
        lastName: 'Torres',
        email: 'camila.torres@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Matías',
        lastName: 'Ramírez',
        email: 'matias.ramirez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Valentina',
        lastName: 'Castro',
        email: 'valentina.castro@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Nicolás',
        lastName: 'Morales',
        email: 'nicolas.morales@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Florencia',
        lastName: 'Aguilar',
        email: 'florencia.aguilar@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Benjamín',
        lastName: 'Rivas',
        email: 'benjamin.rivas@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Antonella',
        lastName: 'Vega',
        email: 'antonella.vega@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Laura',
        lastName: 'Sánchez',
        email: 'laura.sanchez@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'David',
        lastName: 'Fernández',
        email: 'david.fernandez@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'Elena',
        lastName: 'Torres',
        email: 'elena.torres@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'Pablo',
        lastName: 'Mendoza',
        email: 'pablo.mendoza@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'Roberto',
        lastName: 'Gómez',
        email: 'roberto.gomez@test.com',
        role: UserRoleEnum.NGO_MANAGER,
      },
      {
        firstName: 'Sofía',
        lastName: 'Ruiz',
        email: 'sofia.ruiz@test.com',
        role: UserRoleEnum.NGO_MANAGER,
      },
      {
        firstName: 'Miguel',
        lastName: 'Ángel',
        email: 'miguel.angel@test.com',
        role: UserRoleEnum.COMPANY_MANAGER,
      },
      {
        firstName: 'Juez',
        lastName: 'Prueba',
        email: 'juez@test.com',
        role: UserRoleEnum.JUDGE,
      },
      // Participantes edición 2025
      {
        firstName: 'Isabel',
        lastName: 'Ríos',
        email: 'isabel.rios@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Marcos',
        lastName: 'Álvarez',
        email: 'marcos.alvarez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Camilo',
        lastName: 'Suárez',
        email: 'camilo.suarez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Fernanda',
        lastName: 'López',
        email: 'fernanda.lopez@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Diego',
        lastName: 'Vargas',
        email: 'diego.vargas@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      // Postulantes pendientes de validación
      {
        firstName: 'Tomás',
        lastName: 'Gómez',
        email: 'tomas.tech@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      {
        firstName: 'Elena',
        lastName: 'Silva',
        email: 'elena.eco@test.com',
        role: UserRoleEnum.PARTICIPANT,
      },
      // Mentores edición 2025
      {
        firstName: 'Carlos',
        lastName: 'Ríos',
        email: 'carlos.rios@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'María',
        lastName: 'Suárez',
        email: 'maria.suarez@test.com',
        role: UserRoleEnum.MENTOR,
      },
      {
        firstName: 'Pablo',
        lastName: 'Vargas',
        email: 'pablo.vargas@test.com',
        role: UserRoleEnum.MENTOR,
      },
      // Managers de las nuevas orgs
      {
        firstName: 'Lucía',
        lastName: 'Méndez',
        email: 'lucia.mendez@test.com',
        role: UserRoleEnum.NGO_MANAGER,
      },
      {
        firstName: 'Fernando',
        lastName: 'Castro',
        email: 'fernando.castro@test.com',
        role: UserRoleEnum.NGO_MANAGER,
      },
      {
        firstName: 'Isabella',
        lastName: 'Reyes',
        email: 'isabella.reyes@test.com',
        role: UserRoleEnum.COMPANY_MANAGER,
      },
      {
        firstName: 'Tomás',
        lastName: 'García',
        email: 'tomas.garcia@test.com',
        role: UserRoleEnum.COMPANY_MANAGER,
      },
      {
        firstName: 'Valería',
        lastName: 'Paz',
        email: 'valeria.paz@test.com',
        role: UserRoleEnum.COMPANY_MANAGER,
      },
    ];

    const createdUsers: Record<string, User> = {};
    for (const u of usersSeed) {
      let user = await this.userRepository.findOne({
        where: { email: u.email },
      });
      if (!user) {
        user = this.userRepository.create({
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email.toLowerCase(),
          password,
        });
        user = await this.userRepository.save(user);
        await this.userRoleRepository.save(
          this.userRoleRepository.create({
            userId: user.id,
            roleId: roles[u.role].id,
          }),
        );
      }
      createdUsers[u.email] = user;
    }

    // ---- ORGANIZATION MEMBERS ----
    const orgMemberSeed = [
      {
        email: 'roberto.gomez@test.com',
        org: 'TechSolidaria',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Director ejecutivo',
      },
      {
        email: 'sofia.ruiz@test.com',
        org: 'EcoVida',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Coordinadora de proyectos',
      },
      {
        email: 'miguel.angel@test.com',
        org: 'DataForGood',
        role: OrganizationMemberRole.COORDINATOR,
        jobTitle: 'Gerente de innovación',
      },
      // Managers de nuevas orgs edición 2025
      {
        email: 'lucia.mendez@test.com',
        org: 'Fundación Futuro Verde',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Directora ejecutiva',
      },
      {
        email: 'fernando.castro@test.com',
        org: 'Red Solidaria',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Director de proyectos',
      },
      {
        email: 'isabella.reyes@test.com',
        org: 'InnovaTech',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Gerente de operaciones',
      },
      {
        email: 'tomas.garcia@test.com',
        org: 'VerdeCorp',
        role: OrganizationMemberRole.REPRESENTATIVE,
        jobTitle: 'Director de innovación',
      },
      {
        email: 'valeria.paz@test.com',
        org: 'Universidad del Sur',
        role: OrganizationMemberRole.COORDINATOR,
        jobTitle: 'Coordinadora de vinculación',
      },
    ];
    for (const m of orgMemberSeed) {
      const user = createdUsers[m.email];
      const org = orgMap[m.org];
      const exists = await this.orgMemberRepository.findOne({
        where: { userId: user.id, organizationId: org.id },
      });
      if (!exists) {
        await this.orgMemberRepository.save(
          this.orgMemberRepository.create({
            userId: user.id,
            organizationId: org.id,
            role: m.role,
            jobTitle: m.jobTitle,
          }),
        );
      }
    }

    // ---- EDITIONS + MILESTONES + PROJECTS — only if first run ----
    let ed2024: Edition | null = null,
      ed2025: Edition | null = null,
      ed2026: Edition | null = null;
    let createdProjects: Record<string, Project> = {};
    let createdTeams: Record<string, Team> = {};

    if (!seedEditionExists) {
      const editionSeed = [
        {
          name: 'Acelerador 2024',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          status: EditionStatus.FINISHED,
        },
        {
          name: 'Acelerador 2025',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
          status: EditionStatus.FINISHED,
        },
        {
          name: 'Acelerador 2026',
          startDate: '2026-01-01',
          endDate: '2026-12-31',
          status: EditionStatus.PLANNED,
        },
      ];
      const createdEditions: Edition[] = [];
      for (const e of editionSeed) {
        let edition = await this.editionRepository.findOne({
          where: { name: e.name },
        });
        if (!edition) {
          edition = this.editionRepository.create(e);
          edition = await this.editionRepository.save(edition);
        }
        createdEditions.push(edition);
      }
      [ed2024, ed2025, ed2026] = createdEditions;

      // milestones
      for (const ms of [
        {
          name: 'Kickoff',
          date: '2024-03-01',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[0].id,
        },
        {
          name: 'Primer entregable',
          date: '2024-06-30',
          type: MilestoneType.DELIVERABLE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[0].id,
        },
        {
          name: 'Demo Day',
          date: '2024-11-30',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[0].id,
        },
        {
          name: 'Kickoff',
          date: '2025-03-01',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Presentación de proyectos',
          date: '2025-04-15',
          type: MilestoneType.DELIVERABLE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Formación de equipos',
          date: '2025-05-30',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Primer entregable',
          date: '2025-07-30',
          type: MilestoneType.DELIVERABLE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Segundo entregable',
          date: '2025-09-30',
          type: MilestoneType.DELIVERABLE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Demo Day',
          date: '2025-12-15',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.COMPLETED,
          editionId: createdEditions[1].id,
        },
        {
          name: 'Kickoff',
          date: '2026-03-01',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.PENDING,
          editionId: createdEditions[2].id,
        },
        {
          name: 'Primer entregable',
          date: '2026-06-30',
          type: MilestoneType.DELIVERABLE,
          status: MilestoneStatus.PENDING,
          editionId: createdEditions[2].id,
        },
        {
          name: 'Demo Day',
          date: '2026-11-30',
          type: MilestoneType.REFERENCE,
          status: MilestoneStatus.PENDING,
          editionId: createdEditions[2].id,
        },
      ]) {
        const exists = await this.milestoneRepository.findOne({
          where: { name: ms.name, editionId: ms.editionId },
        });
        if (!exists)
          await this.milestoneRepository.save(
            this.milestoneRepository.create(ms),
          );
      }

      // projects
      const projectSeed = [
        {
          title: 'Plataforma de reciclaje comunitario',
          description: 'App para coordinar reciclaje entre vecinos',
          editionId: createdEditions[0].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Red de huertos urbanos',
          description:
            'Plataforma para gestionar huertos urbanos colaborativos',
          editionId: createdEditions[0].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'App de reciclaje inteligente',
          description: 'Aplicación móvil con IA para clasificación de residuos',
          editionId: createdEditions[1].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Plataforma de mentorías virtuales',
          description: 'Sistema de emparejamiento y seguimiento de mentorías',
          editionId: createdEditions[1].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Sistema de gestión de huertos urbanos',
          description: 'Dashboard para monitorear huertos y cosechas',
          editionId: createdEditions[1].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'App de voluntariado corporativo',
          description: 'Plataforma para conectar voluntarios con ONGs',
          editionId: createdEditions[1].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Marketplace de productos sustentables',
          description: 'E-commerce para productos ecológicos locales',
          editionId: createdEditions[2].id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Red de economía circular',
          description: 'Plataforma de intercambio de materiales reciclables',
          editionId: createdEditions[2].id,
          status: ProjectStatus.AVAILABLE,
        },
      ];
      for (const p of projectSeed) {
        let project = await this.projectRepository.findOne({
          where: { title: p.title, editionId: p.editionId },
        });
        if (!project) {
          project = this.projectRepository.create(p);
          project = await this.projectRepository.save(project);
        }
        createdProjects[p.title] = project;
      }

      // edition participants (base)
      const basePartEmails = [
        'juan.perez@test.com',
        'maria.garcia@test.com',
        'carlos.lopez@test.com',
        'ana.martinez@test.com',
        'pedro.rodriguez@test.com',
        'lucia.hernandez@test.com',
        'santiago.diaz@test.com',
      ];
      const basePartOrg: Record<string, string> = {
        'juan.perez@test.com': 'TechSolidaria',
        'maria.garcia@test.com': 'InnovaEduca',
        'carlos.lopez@test.com': 'EcoVida',
        'ana.martinez@test.com': 'DataForGood',
        'pedro.rodriguez@test.com': 'TechSolidaria',
        'lucia.hernandez@test.com': 'InnovaEduca',
        'santiago.diaz@test.com': 'EcoVida',
      };
      const basePartStatus: Record<string, ParticipantStatus> = {
        'juan.perez@test.com': ParticipantStatus.APPROVED,
        'maria.garcia@test.com': ParticipantStatus.APPROVED,
        'carlos.lopez@test.com': ParticipantStatus.APPROVED,
        'ana.martinez@test.com': ParticipantStatus.APPROVED,
        'pedro.rodriguez@test.com': ParticipantStatus.APPROVED,
        'lucia.hernandez@test.com': ParticipantStatus.APPROVED,
        'santiago.diaz@test.com': ParticipantStatus.APPROVED,
      };
      for (const email of basePartEmails) {
        const existing = await this.editionParticipantRepository.findOne({
          where: {
            editionId: createdEditions[2].id,
            userId: createdUsers[email].id,
          },
        });
        if (!existing) {
          await this.editionParticipantRepository.save(
            this.editionParticipantRepository.create({
              editionId: createdEditions[2].id,
              userId: createdUsers[email].id,
              organizationId: orgMap[basePartOrg[email]].id,
              status: basePartStatus[email],
            }),
          );
        }
      }

      // edition mentors (base)
      const baseMenEmails = [
        'laura.sanchez@test.com',
        'david.fernandez@test.com',
        'elena.torres@test.com',
      ];
      const baseMenOrg: Record<string, string> = {
        'laura.sanchez@test.com': 'InnovaEduca',
        'david.fernandez@test.com': 'TechSolidaria',
        'elena.torres@test.com': 'EcoVida',
      };
      for (const email of baseMenEmails) {
        const existing = await this.editionMentorRepository.findOne({
          where: {
            editionId: createdEditions[2].id,
            userId: createdUsers[email].id,
          },
        });
        if (!existing) {
          await this.editionMentorRepository.save(
            this.editionMentorRepository.create({
              editionId: createdEditions[2].id,
              userId: createdUsers[email].id,
              organizationId: orgMap[baseMenOrg[email]].id,
              status: MentorStatus.APPROVED,
            }),
          );
        }
      }

      // Seed finished mentor for DataForGood in ed2025 (Acelerador 2025 - Finalizada)
      if (createdEditions[1] && createdUsers['carlos.rios@test.com'] && orgMap['DataForGood']) {
        const existing2025 = await this.editionMentorRepository.findOne({
          where: {
            editionId: createdEditions[1].id,
            userId: createdUsers['carlos.rios@test.com'].id,
          },
        });
        if (!existing2025) {
          const m2025 = await this.editionMentorRepository.save(
            this.editionMentorRepository.create({
              editionId: createdEditions[1].id,
              userId: createdUsers['carlos.rios@test.com'].id,
              organizationId: orgMap['DataForGood'].id,
              status: MentorStatus.APPROVED,
            }),
          );
          let team2025 = await this.teamRepository.findOne({
            where: { name: 'DataInnovators 2025', editionId: createdEditions[1].id },
          });
          const proj2025 = await this.projectRepository.findOne({
            where: {
              title: 'App de reciclaje inteligente',
              editionId: createdEditions[1].id,
            },
          });
          if (!team2025 && proj2025) {
            team2025 = await this.teamRepository.findOne({
              where: { projectId: proj2025.id },
            });
          }
          if (!team2025) {
            team2025 = await this.teamRepository.save(
              this.teamRepository.create({
                name: 'DataInnovators 2025',
                status: TeamStatus.FORMING,
                editionId: createdEditions[1].id,
                projectId: proj2025?.id,
              }),
            );
          }
          const existingTm = await this.teamMentorRepository.findOne({
            where: { teamId: team2025.id, mentorId: m2025.id },
          });
          if (!existingTm) {
            await this.teamMentorRepository.save(
              this.teamMentorRepository.create({
                teamId: team2025.id,
                mentorId: m2025.id,
              }),
            );
          }
        }
      }
    }

    // ---- TABLES THAT ALWAYS RUN (additive, check existence) ----
    // Fetch editions if seeded in a previous run
    if (!ed2025) {
      ed2025 = await this.editionRepository.findOne({
        where: { name: 'Acelerador 2025' },
      });
      ed2024 = await this.editionRepository.findOne({
        where: { name: 'Acelerador 2024' },
      });
      ed2026 = await this.editionRepository.findOne({
        where: { name: 'Acelerador 2026' },
      });
    }

    // Fetch or create projects for 2026 edition (for teams)
    if (ed2026) {
      const titles = [
        'App de reciclaje inteligente',
        'Plataforma de mentorías virtuales',
        'Sistema de gestión de huertos urbanos',
        'App de voluntariado corporativo',
      ];
      for (const title of titles) {
        let p = await this.projectRepository.findOne({
          where: { title, editionId: ed2026.id },
        });
        if (!p) {
          p = this.projectRepository.create({
            title,
            description: '',
            editionId: ed2026.id,
            status: ProjectStatus.AVAILABLE,
          });
          p = await this.projectRepository.save(p);
        }
        createdProjects[title] = p;
      }
    }

    // Fetch or create teams (additive)
    if (Object.keys(createdTeams).length === 0 && ed2026) {
      for (const t of [
        {
          name: 'EcoWarriors',
          status: TeamStatus.FORMING,
          project: 'App de reciclaje inteligente',
        },
        {
          name: 'MentorConnect',
          status: TeamStatus.FORMING,
          project: 'Plataforma de mentorías virtuales',
        },
      ]) {
        let team = await this.teamRepository.findOne({
          where: { name: t.name, editionId: ed2026.id },
        });
        if (!team) {
          const project = createdProjects[t.project];
          team = this.teamRepository.create({
            name: t.name,
            status: t.status,
            editionId: ed2026.id,
            projectId: project?.id,
          });
          team = await this.teamRepository.save(team);
        }
        createdTeams[t.name] = team;
      }
    }

    // New teams (always try to create, skip if exist)
    if (ed2026) {
      const newTeams = [
        {
          name: 'GreenInnovators',
          status: TeamStatus.FORMING,
          project: 'Sistema de gestión de huertos urbanos',
        },
        {
          name: 'CodeForChange',
          status: TeamStatus.FORMING,
          project: 'App de voluntariado corporativo',
        },
        {
          name: 'EcoDataLab',
          status: TeamStatus.FORMING,
          project: undefined as string | undefined,
        },
      ];
      for (const t of newTeams) {
        let team = await this.teamRepository.findOne({
          where: { name: t.name, editionId: ed2026.id },
        });
        if (!team) {
          const project = t.project
            ? (createdProjects[t.project] ??
              (await this.projectRepository.findOne({
                where: { title: t.project, editionId: ed2026.id },
              })))
            : null;
          team = this.teamRepository.create({
            name: t.name,
            status: t.status,
            editionId: ed2026.id,
            projectId: project?.id,
          });
          team = await this.teamRepository.save(team);
        }
        createdTeams[t.name] = team;
      }
    }

    // Edition participants (new users)
    if (ed2026) {
      const newPartEmails = [
        'camila.torres@test.com',
        'matias.ramirez@test.com',
        'valentina.castro@test.com',
        'nicolas.morales@test.com',
        'florencia.aguilar@test.com',
        'benjamin.rivas@test.com',
        'antonella.vega@test.com',
        'tomas.tech@test.com',
        'elena.eco@test.com',
      ];
      const newPartOrg: Record<string, string> = {
        'camila.torres@test.com': 'DataForGood',
        'matias.ramirez@test.com': 'TechSolidaria',
        'valentina.castro@test.com': 'EcoVida',
        'nicolas.morales@test.com': 'InnovaEduca',
        'florencia.aguilar@test.com': 'DataForGood',
        'benjamin.rivas@test.com': 'TechSolidaria',
        'antonella.vega@test.com': 'EcoVida',
        'tomas.tech@test.com': 'TechSolidaria',
        'elena.eco@test.com': 'EcoVida',
      };
      const newPartStatus: Record<string, ParticipantStatus> = {
        'camila.torres@test.com': ParticipantStatus.APPROVED,
        'matias.ramirez@test.com': ParticipantStatus.APPROVED,
        'valentina.castro@test.com': ParticipantStatus.APPROVED,
        'nicolas.morales@test.com': ParticipantStatus.APPROVED,
        'florencia.aguilar@test.com': ParticipantStatus.APPROVED,
        'benjamin.rivas@test.com': ParticipantStatus.APPROVED,
        'antonella.vega@test.com': ParticipantStatus.APPROVED,
        'tomas.tech@test.com': ParticipantStatus.APPROVED,
        'elena.eco@test.com': ParticipantStatus.APPROVED,
      };
      for (const email of newPartEmails) {
        const user = createdUsers[email];
        if (!user) continue;
        const existing = await this.editionParticipantRepository.findOne({
          where: { editionId: ed2026.id, userId: user.id },
        });
        if (!existing) {
          await this.editionParticipantRepository.save(
            this.editionParticipantRepository.create({
              editionId: ed2026.id,
              userId: user.id,
              organizationId: orgMap[newPartOrg[email]].id,
              status: newPartStatus[email],
            }),
          );
        }
      }

      // Edition mentors (new)
      const newMenEmails = ['pablo.mendoza@test.com'];
      const newMenOrg: Record<string, string> = {
        'pablo.mendoza@test.com': 'DataForGood',
      };
      for (const email of newMenEmails) {
        const user = createdUsers[email];
        if (!user) continue;
        const existing = await this.editionMentorRepository.findOne({
          where: { editionId: ed2026.id, userId: user.id },
        });
        if (!existing) {
          await this.editionMentorRepository.save(
            this.editionMentorRepository.create({
              editionId: ed2026.id,
              userId: user.id,
              organizationId: orgMap[newMenOrg[email]].id,
              status: MentorStatus.APPROVED,
            }),
          );
        }
      }
    }

    // ---- TEAM PARTICIPANTS (fetch saved participants first) ----
    if (ed2026 && Object.keys(createdTeams).length > 0) {
      const allPartEmails = [
        'juan.perez@test.com',
        'maria.garcia@test.com',
        'pedro.rodriguez@test.com',
        'carlos.lopez@test.com',
        'ana.martinez@test.com',
        'lucia.hernandez@test.com',
        'camila.torres@test.com',
        'matias.ramirez@test.com',
        'valentina.castro@test.com',
        'nicolas.morales@test.com',
        'florencia.aguilar@test.com',
        'santiago.diaz@test.com',
        'benjamin.rivas@test.com',
        'antonella.vega@test.com',
      ];
      const partCache: Record<string, EditionParticipant> = {};
      for (const email of allPartEmails) {
        const user = createdUsers[email];
        if (!user) continue;
        const ep = await this.editionParticipantRepository.findOne({
          where: { editionId: ed2026.id, userId: user.id },
        });
        if (ep) partCache[email] = ep;
      }

      const tpSeed = [
        { team: 'EcoWarriors', participant: 'juan.perez@test.com' },
        { team: 'EcoWarriors', participant: 'maria.garcia@test.com' },
        { team: 'EcoWarriors', participant: 'pedro.rodriguez@test.com' },
        { team: 'EcoWarriors', participant: 'valentina.castro@test.com' },
        { team: 'EcoWarriors', participant: 'matias.ramirez@test.com' },
        { team: 'MentorConnect', participant: 'carlos.lopez@test.com' },
        { team: 'MentorConnect', participant: 'ana.martinez@test.com' },
        { team: 'MentorConnect', participant: 'lucia.hernandez@test.com' },
        { team: 'MentorConnect', participant: 'nicolas.morales@test.com' },
        { team: 'MentorConnect', participant: 'florencia.aguilar@test.com' },
        { team: 'GreenInnovators', participant: 'santiago.diaz@test.com' },
        { team: 'GreenInnovators', participant: 'camila.torres@test.com' },
        { team: 'CodeForChange', participant: 'benjamin.rivas@test.com' },
        { team: 'CodeForChange', participant: 'antonella.vega@test.com' },
      ];
      for (const tp of tpSeed) {
        const team = createdTeams[tp.team];
        const part = partCache[tp.participant];
        if (!team || !part) continue;
        const existing = await this.teamParticipantRepository.findOne({
          where: { teamId: team.id, participantId: part.id },
        });
        if (!existing) {
          await this.teamParticipantRepository.save(
            this.teamParticipantRepository.create({
              teamId: team.id,
              participantId: part.id,
            }),
          );
        }
      }

      // ---- TEAM MENTORS ----
      const allMenEmails = [
        'laura.sanchez@test.com',
        'david.fernandez@test.com',
        'elena.torres@test.com',
        'pablo.mendoza@test.com',
      ];
      const menCache: Record<string, EditionMentor> = {};
      for (const email of allMenEmails) {
        const user = createdUsers[email];
        if (!user) continue;
        const em = await this.editionMentorRepository.findOne({
          where: { editionId: ed2026.id, userId: user.id },
        });
        if (em) menCache[email] = em;
      }

      const tmSeed = [
        { team: 'EcoWarriors', mentor: 'laura.sanchez@test.com' },
        { team: 'EcoWarriors', mentor: 'pablo.mendoza@test.com' },
        { team: 'MentorConnect', mentor: 'david.fernandez@test.com' },
        { team: 'MentorConnect', mentor: 'elena.torres@test.com' },
        { team: 'GreenInnovators', mentor: 'elena.torres@test.com' },
        { team: 'CodeForChange', mentor: 'pablo.mendoza@test.com' },
      ];
      for (const tm of tmSeed) {
        const team = createdTeams[tm.team];
        const mentor = menCache[tm.mentor];
        if (!team || !mentor) continue;
        const existing = await this.teamMentorRepository.findOne({
          where: { teamId: team.id, mentorId: mentor.id },
        });
        if (!existing) {
          await this.teamMentorRepository.save(
            this.teamMentorRepository.create({
              teamId: team.id,
              mentorId: mentor.id,
            }),
          );
        }
      }

      // ---- CERTIFICATES ----
      const juan = createdUsers['juan.perez@test.com'];
      if (juan && ed2024 && ed2026) {
        const certsToCreate = [
          {
            userId: juan.id,
            editionId: ed2024.id,
            type: CertificateType.PARTICIPATION,
          },
          {
            userId: juan.id,
            editionId: ed2026.id,
            type: CertificateType.PARTICIPATION,
          },
        ];
        
        for (const certData of certsToCreate) {
          const existing = await this.certificateRepository.findOne({
            where: { userId: certData.userId, editionId: certData.editionId, type: certData.type },
          });
          if (!existing) {
            await this.certificateRepository.save(this.certificateRepository.create(certData));
          }
        }
      }

      // Ensure DataForGood has multiple mentors in ed2026 (David Fernández + Pablo Mendoza)
      const dfgOrg = await this.orgRepository.findOne({ where: { name: 'DataForGood' } });
      const davidUser = await this.userRepository.findOne({ where: { email: 'david.fernandez@test.com' } });
      if (dfgOrg && davidUser) {
        const existingDfg = await this.editionMentorRepository.findOne({
          where: { editionId: ed2026.id, userId: davidUser.id },
        });
        if (!existingDfg) {
          await this.editionMentorRepository.save(
            this.editionMentorRepository.create({
              editionId: ed2026.id,
              userId: davidUser.id,
              organizationId: dfgOrg.id,
              status: MentorStatus.APPROVED,
            }),
          );
        }
      }
    }

    // ---- EDICIÓN 2025: participantes, mentores, orgs, equipos, proyectos ----
    if (ed2025) {
      // Proyectos extras para edición 2025
      const extraProjects2025 = [
        {
          title: 'Plataforma de donaciones inteligentes',
          description: 'Sistema de donaciones con matching automático por IA',
          editionId: ed2025.id,
          status: ProjectStatus.AVAILABLE,
        },
        {
          title: 'Sistema de monitoreo comunitario',
          description: 'Dashboard ciudadano para monitoreo ambiental barrial',
          editionId: ed2025.id,
          status: ProjectStatus.AVAILABLE,
        },
      ];
      for (const p of extraProjects2025) {
        let project = await this.projectRepository.findOne({
          where: { title: p.title, editionId: p.editionId },
        });
        if (!project) {
          project = this.projectRepository.create(p);
          project = await this.projectRepository.save(project);
        }
        createdProjects[p.title] = project;
      }

      // Participantes edición 2025
      const part2025Data = [
        { email: 'isabel.rios@test.com', org: 'Fundación Futuro Verde' },
        { email: 'marcos.alvarez@test.com', org: 'Red Solidaria' },
        { email: 'camilo.suarez@test.com', org: 'InnovaTech' },
        { email: 'fernanda.lopez@test.com', org: 'VerdeCorp' },
        { email: 'diego.vargas@test.com', org: 'Universidad del Sur' },
      ];
      for (const p of part2025Data) {
        const user = createdUsers[p.email] ?? await this.userRepository.findOne({ where: { email: p.email } });
        const org = orgMap[p.org] ?? await this.orgRepository.findOne({ where: { name: p.org } });
        if (!user || !org) continue;
        const existing = await this.editionParticipantRepository.findOne({
          where: { editionId: ed2025.id, userId: user.id },
        });
        if (!existing) {
          await this.editionParticipantRepository.save(
            this.editionParticipantRepository.create({
              editionId: ed2025.id,
              userId: user.id,
              organizationId: org.id,
              status: ParticipantStatus.APPROVED,
            }),
          );
        }
      }

      // Mentores edición 2025
      const men2025Data = [
        { email: 'carlos.rios@test.com', org: 'Fundación Futuro Verde' },
        { email: 'maria.suarez@test.com', org: 'InnovaTech' },
        { email: 'pablo.vargas@test.com', org: 'Universidad del Sur' },
        { email: 'pablo.mendoza@test.com', org: 'DataForGood' },
      ];
      for (const m of men2025Data) {
        const user = createdUsers[m.email] ?? await this.userRepository.findOne({ where: { email: m.email } });
        const org = orgMap[m.org] ?? await this.orgRepository.findOne({ where: { name: m.org } });
        if (!user || !org) continue;
        const existing = await this.editionMentorRepository.findOne({
          where: { editionId: ed2025.id, userId: user.id },
        });
        if (!existing) {
          await this.editionMentorRepository.save(
            this.editionMentorRepository.create({
              editionId: ed2025.id,
              userId: user.id,
              organizationId: org.id,
              status: MentorStatus.APPROVED,
            }),
          );
        }
      }

      // Equipos edición 2025
      const team2025Seed = [
        {
          name: 'TechForGood',
          status: TeamStatus.FORMING,
          editionId: ed2025.id,
          project: 'Plataforma de donaciones inteligentes',
        },
        {
          name: 'EduImpact',
          status: TeamStatus.FORMING,
          editionId: ed2025.id,
          project: 'Sistema de monitoreo comunitario',
        },
      ];
      const createdTeams2025: Record<string, Team> = {};
      for (const t of team2025Seed) {
        let team = await this.teamRepository.findOne({
          where: { name: t.name, editionId: t.editionId },
        });
        if (!team) {
          const proj = createdProjects[t.project] ?? await this.projectRepository.findOne({ where: { title: t.project, editionId: ed2025.id } });
          team = this.teamRepository.create({
            name: t.name,
            status: t.status,
            editionId: t.editionId,
            projectId: proj?.id,
          });
          team = await this.teamRepository.save(team);
        }
        createdTeams2025[t.name] = team;
      }

      // Team participants edición 2025
      const partCache2025: Record<string, EditionParticipant> = {};
      for (const p of part2025Data) {
        const user = createdUsers[p.email] ?? await this.userRepository.findOne({ where: { email: p.email } });
        if (!user) continue;
        const ep = await this.editionParticipantRepository.findOne({
          where: { editionId: ed2025.id, userId: user.id },
        });
        if (ep) partCache2025[p.email] = ep;
      }

      const tp2025Seed = [
        { team: 'TechForGood', participant: 'isabel.rios@test.com' },
        { team: 'TechForGood', participant: 'marcos.alvarez@test.com' },
        { team: 'TechForGood', participant: 'camilo.suarez@test.com' },
        { team: 'EduImpact', participant: 'fernanda.lopez@test.com' },
        { team: 'EduImpact', participant: 'diego.vargas@test.com' },
      ];
      for (const tp of tp2025Seed) {
        const team = createdTeams2025[tp.team];
        const part = partCache2025[tp.participant];
        if (!team || !part) continue;
        const existing = await this.teamParticipantRepository.findOne({
          where: { teamId: team.id, participantId: part.id },
        });
        if (!existing) {
          await this.teamParticipantRepository.save(
            this.teamParticipantRepository.create({
              teamId: team.id,
              participantId: part.id,
            }),
          );
        }
      }

      // Team mentors edición 2025
      const menCache2025: Record<string, EditionMentor> = {};
      for (const m of men2025Data) {
        const user = createdUsers[m.email] ?? await this.userRepository.findOne({ where: { email: m.email } });
        if (!user) continue;
        const em = await this.editionMentorRepository.findOne({
          where: { editionId: ed2025.id, userId: user.id },
        });
        if (em) menCache2025[m.email] = em;
      }

      const tm2025Seed = [
        { team: 'TechForGood', mentor: 'carlos.rios@test.com' },
        { team: 'TechForGood', mentor: 'maria.suarez@test.com' },
        { team: 'TechForGood', mentor: 'pablo.mendoza@test.com' },
        { team: 'EduImpact', mentor: 'pablo.vargas@test.com' },
      ];
      for (const tm of tm2025Seed) {
        const team = createdTeams2025[tm.team];
        const mentor = menCache2025[tm.mentor];
        if (!team || !mentor) continue;
        const existing = await this.teamMentorRepository.findOne({
          where: { teamId: team.id, mentorId: mentor.id },
        });
        if (!existing) {
          await this.teamMentorRepository.save(
            this.teamMentorRepository.create({
              teamId: team.id,
              mentorId: mentor.id,
            }),
          );
        }
      }
      for (const tm of tm2025Seed) {
        const team = createdTeams2025[tm.team];
        const mentor = menCache2025[tm.mentor];
        if (!team || !mentor) continue;
        const existing = await this.teamMentorRepository.findOne({
          where: { teamId: team.id, mentorId: mentor.id },
        });
        if (!existing) {
          await this.teamMentorRepository.save(
            this.teamMentorRepository.create({
              teamId: team.id,
              mentorId: mentor.id,
            }),
          );
        }
      }
    }

    // ---- DEMO STATUS NORMALIZATION (always runs so the demo stays consistent) ----
    await this.projectRepository
      .createQueryBuilder()
      .update(Project)
      .set({ status: ProjectStatus.AVAILABLE })
      .execute();

    await this.teamRepository
      .createQueryBuilder()
      .update(Team)
      .set({ status: TeamStatus.FORMING })
      .execute();

    await this.editionParticipantRepository
      .createQueryBuilder()
      .update(EditionParticipant)
      .set({ status: ParticipantStatus.APPROVED })
      .execute();

    await this.editionMentorRepository
      .createQueryBuilder()
      .update(EditionMentor)
      .set({ status: MentorStatus.APPROVED })
      .execute();
  }
}
