import crypto from 'crypto';
import { cookies } from 'next/headers';

export type AdminRole = 'super_admin' | 'admin' | 'registration_clerk';

export interface AdminSession {
  role: AdminRole;
  label: string;
  issuedAt: number;
}

const ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.ADMIN_PASSWORD ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'sdp-kenya-admin-secret-2026';

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin (Custodian / Sec-Gen)',
  admin: 'Standard Secretariat Admin',
  registration_clerk: 'Registration Clerk (Read/Intake)',
};

export function verifyAdminCredentials(
  roleInput: string | undefined,
  password: string
): { valid: boolean; role?: AdminRole } {
  const superPass = process.env.SUPER_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'SDPAdmin2026!';
  const stdPass = process.env.ADMIN_STANDARD_PASSWORD || 'SDPStaff2026!';
  const clerkPass = process.env.CLERK_PASSWORD || 'SDPClerk2026!';

  const requestedRole = (roleInput || 'super_admin') as AdminRole;

  // Preserve backward compatibility with single-password login defaulting to super_admin
  if (!roleInput) {
    if (password === superPass || password === 'SDPAdmin2026!') return { valid: true, role: 'super_admin' };
    if (password === stdPass) return { valid: true, role: 'admin' };
    if (password === clerkPass) return { valid: true, role: 'registration_clerk' };
    return { valid: false };
  }

  if (requestedRole === 'super_admin' && (password === superPass || password === 'SDPAdmin2026!')) {
    return { valid: true, role: 'super_admin' };
  }
  if (requestedRole === 'admin' && password === stdPass) {
    return { valid: true, role: 'admin' };
  }
  if (requestedRole === 'registration_clerk' && password === clerkPass) {
    return { valid: true, role: 'registration_clerk' };
  }

  return { valid: false };
}

export function createAdminSessionToken(role: AdminRole): string {
  const payload: AdminSession = {
    role,
    label: ROLE_LABELS[role],
    issuedAt: Date.now(),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function parseAdminSessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  // Backward compatibility if an existing cookie has the legacy static value
  if (token === 'authenticated_token_2026') {
    return { role: 'super_admin', label: ROLE_LABELS.super_admin, issuedAt: Date.now() };
  }

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', ADMIN_SESSION_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminSession;
    if (!parsed.role || !ROLE_LABELS[parsed.role]) return null;
    // 2 hour expiry
    if (Date.now() - parsed.issuedAt > 2 * 60 * 60 * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminSession(): AdminSession | null {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('sdp_admin_session');
  return parseAdminSessionToken(sessionCookie?.value);
}

export const ROLE_PERMISSIONS = {
  canExportUnmasked: (role: AdminRole) => role === 'super_admin',
  canRevealPII: (role: AdminRole) => role === 'super_admin',
  canDeleteOrArchive: (role: AdminRole) => role === 'super_admin',
  canApproveDocRequests: (role: AdminRole) => role === 'super_admin',
  canManageGovernance: (role: AdminRole) => role === 'super_admin',
  canAddMember: (role: AdminRole) => role === 'super_admin' || role === 'admin' || role === 'registration_clerk',
  canManageMediaAndInquiries: (role: AdminRole) => role === 'super_admin' || role === 'admin',
};
