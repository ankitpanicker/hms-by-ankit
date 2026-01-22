export type UserRole =
  | 'superadmin'
  | 'admin'
  | 'doctor'
  | 'nurse'
  | 'reception'
  | 'lab'
  | 'pharmacy'
  | 'accounts';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: readonly UserRole[];
  department?: string;
  branch_id?: string | null;
  is_doctor?: boolean;
  is_staff?: boolean;
  isAdmin?: boolean;
  avatarUrl?: string;
}

export const ROLES: Record<string, UserRole> = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  RECEPTION: 'reception',
  LAB: 'lab',
  PHARMACY: 'pharmacy',
  ACCOUNTS: 'accounts',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: 'Super Administrator',
  admin: 'Hospital Administrator',
  doctor: 'Doctor',
  nurse: 'Nurse',
  reception: 'Reception / Front Desk',
  lab: 'Laboratory Staff',
  pharmacy: 'Pharmacy Staff',
  accounts: 'Accountant / Billing',
};
