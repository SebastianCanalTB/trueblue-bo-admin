export interface Users {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  lastEntry: Date;
  createdAt: Date;
  role: Role;
}
export interface FiltetrUsers {
  filter: string;
  status: string;
  limit: number;
  offset: number;
}
export interface Role {
  id: number;
  name: string;
  permits: Permit[];
}

export interface Permit {
  id: number;
  name: string;
  route: string;
}

export interface GetRolesResponse {
  id: number;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  permits: PermitRoles[];
}

export interface PermitRoles {
  id: number;
  name: string;
  route: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
