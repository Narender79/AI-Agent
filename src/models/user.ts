export type UserRole = "owner" | "editor" | "viewer";

export interface AppUser {
  id: string;
  email: string;
  orgId?: string;
  role?: UserRole;
}