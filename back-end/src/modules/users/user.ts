import type { UserRole } from '../../db/schema/users.schema.js';

export interface User {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string;
  emailVerified: boolean;
  imageUrl: string | null;
  role: UserRole;
}
