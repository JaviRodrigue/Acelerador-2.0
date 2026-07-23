import { ApiProperty } from '@nestjs/swagger';

export class OngReportResponseDto {
  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Organization name' })
  organizationName: string;

  @ApiProperty({ description: 'Total participants registered for this organization' })
  totalParticipants: number;

  @ApiProperty({ description: 'Approved participants' })
  approvedParticipants: number;

  @ApiProperty({ description: 'Active participants' })
  activeParticipants: number;

  @ApiProperty({ description: 'Finished participants' })
  finishedParticipants: number;

  static from(org: any, participants: any[] = []): OngReportResponseDto {
    const dto = new OngReportResponseDto();
    dto.organizationId = org?.id ?? '';
    dto.organizationName = org?.name ?? '';
    dto.totalParticipants = participants.length;
    dto.approvedParticipants = participants.filter(
      (p) => p?.status === 'APPROVED',
    ).length;
    dto.activeParticipants = participants.filter(
      (p) => p?.status === 'ACTIVE',
    ).length;
    dto.finishedParticipants = participants.filter(
      (p) => p?.status === 'FINISHED',
    ).length;
    return dto;
  }
}

export class CompanyReportResponseDto {
  @ApiProperty({ description: 'Organization ID' })
  organizationId: string;

  @ApiProperty({ description: 'Organization name' })
  organizationName: string;

  @ApiProperty({ description: 'Total mentors registered for this company' })
  totalMentors: number;

  @ApiProperty({ description: 'Active mentors' })
  activeMentors: number;

  @ApiProperty({ description: 'Finished mentors' })
  finishedMentors: number;

  static from(org: any, mentors: any[] = []): CompanyReportResponseDto {
    const dto = new CompanyReportResponseDto();
    dto.organizationId = org?.id ?? '';
    dto.organizationName = org?.name ?? '';
    dto.totalMentors = mentors.length;
    dto.activeMentors = mentors.filter(
      (m) => m?.status === 'ACTIVE',
    ).length;
    dto.finishedMentors = mentors.filter(
      (m) => m?.status === 'FINISHED',
    ).length;
    return dto;
  }
}
