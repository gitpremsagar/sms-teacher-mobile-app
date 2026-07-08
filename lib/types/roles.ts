export type Role = "ADMIN" | "TEACHER" | "STUDENT" | "PARENT";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};
