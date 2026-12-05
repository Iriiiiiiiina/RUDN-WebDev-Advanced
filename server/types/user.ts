export type Role = "user" | "moderator";

export type User = {
  id: number;
  email: string;
  displayName: string;
  role: Role;
};
