export interface ApiKey {
  id: string;
  name: string;
  lastFour: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface NewApiKey {
  name: string;
  expiresAt: string | null;
}
