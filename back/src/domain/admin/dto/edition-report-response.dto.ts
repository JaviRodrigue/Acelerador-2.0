import { ApiProperty } from '@nestjs/swagger';
export * from './organization-report-response.dto';

export class EditionReportResponseDto {
  @ApiProperty({ description: 'Edition ID' })
  editionId: string;

  @ApiProperty({ description: 'Edition name' })
  editionName: string;

  @ApiProperty({ description: 'Edition status' })
  editionStatus: string;

  @ApiProperty({ description: 'Start date' })
  startDate: Date | string;

  @ApiProperty({ description: 'End date' })
  endDate: Date | string;

  @ApiProperty({ description: 'Total registered participants' })
  totalParticipants: number;

  @ApiProperty({ description: 'Total assigned mentors' })
  totalMentors: number;

  @ApiProperty({ description: 'Total teams' })
  totalTeams: number;

  @ApiProperty({ description: 'Total projects' })
  totalProjects: number;

  @ApiProperty({ description: 'Total evaluations' })
  totalEvaluations: number;

  @ApiProperty({ description: 'Total certificates issued' })
  totalCertificates: number;

  static from(data: {
    edition: any;
    totalParticipants: number;
    totalMentors: number;
    totalTeams: number;
    totalProjects: number;
    totalEvaluations: number;
    totalCertificates: number;
  }): EditionReportResponseDto {
    const dto = new EditionReportResponseDto();
    dto.editionId = data.edition.id;
    dto.editionName = data.edition.name;
    dto.editionStatus = data.edition.status;
    dto.startDate = data.edition.startDate;
    dto.endDate = data.edition.endDate;
    dto.totalParticipants = data.totalParticipants;
    dto.totalMentors = data.totalMentors;
    dto.totalTeams = data.totalTeams;
    dto.totalProjects = data.totalProjects;
    dto.totalEvaluations = data.totalEvaluations;
    dto.totalCertificates = data.totalCertificates;
    return dto;
  }
}
