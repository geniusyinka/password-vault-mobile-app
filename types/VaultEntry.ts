export interface VaultEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  website?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
} 