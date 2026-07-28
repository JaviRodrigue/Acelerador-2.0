import { UserProfile } from "./user";

// Assuming a simplified Edition structure is returned by the endpoint
export interface Edition {
  id: string;
  name: string;
  // Add other relevant fields if needed, like course image, etc.
}

export enum CertificateType {
  PARTICIPATION = 'PARTICIPATION',
  MENTORSHIP = 'MENTORSHIP',
  JUDGE = 'JUDGE',
}

export interface Certificate {
  id: string;
  userId: string;
  editionId: string;
  type: CertificateType;
  issuedAt: Date;
  user: UserProfile;
  edition: Edition;
}
