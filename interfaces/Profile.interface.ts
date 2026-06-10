export interface ProfileData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  photoUrl: null;
  type: string;
  verificationCode: string;
  lastEntry: Date;
  role: Role;
}

export interface Role {
  id: number;
  name: string;
  status: Status;
  createdAt: Date;
  updatedAt: Date;
  permits?: Role[];
  route?: string;
}

export enum Status {
  Active = "active",
}
