import type { Role } from '../../../generated/prisma/client';

export interface AuthUser {
  id: string;
  role: Role;
}
