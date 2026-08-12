export interface PublicSettings {
  contactEmail: string;
}

export interface AppSettings extends PublicSettings {
  id: string;
  createdAt: string;
  updatedAt: string;
}
