export interface GetLogResponse {
  id: number;
  module: string;
  entityId: number;
  action: string;
  description: string;
  source: string;
  createdAt: Date;
  comment: null;
  user: User;
  role: Role;
  userWeb: UserWeb;
}
export interface FormLog {
  limit: number;
  offset: number;
}
export interface Role {
  id: number;
  name: string;
}

export interface User {
  id: string;
  fullName: string;
}

export interface UserWeb {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string;
}
