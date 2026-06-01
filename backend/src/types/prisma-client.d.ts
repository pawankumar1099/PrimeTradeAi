declare module '@prisma/client' {
  export type Role = 'USER' | 'ADMIN';
  export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE';

  export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
  }

  export class PrismaClient {
    user: any;
    task: any;
    $disconnect(): Promise<void>;
  }

  export const PrismaClient: typeof PrismaClient;
}