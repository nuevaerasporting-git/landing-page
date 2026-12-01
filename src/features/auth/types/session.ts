export type UserRole = "admin" | "editor";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
}

export interface AuthAccount extends AuthenticatedUser {
  passwordHash: string;
  isActive: boolean;
}

export interface CreatedSession {
  token: string;
  expiresAt: Date;
}

export interface LoginState {
  error: string | null;
}
