export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  active: boolean;
  roles: { role: { name: string } }[];
  createdAt: string;
}
