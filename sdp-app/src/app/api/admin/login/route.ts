import { NextResponse } from 'next/server';
import {
  AdminRole,
  createAdminSessionToken,
  ROLE_LABELS,
  verifyAdminCredentials,
} from '@/lib/adminAuth';
import { supabaseServer } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { password, role } = await request.json();

    let authenticatedRole: AdminRole | undefined;

    const check = verifyAdminCredentials(role, password || '');
    if (check.valid && check.role) {
      authenticatedRole = check.role;
    } else {
      // Check dynamically registered authorized admin users
      const { data: adminUsers } = await supabaseServer
        .from('contacts')
        .select('message, subject')
        .like('subject', 'ADMIN_USER |%');

      for (const row of adminUsers || []) {
        try {
          const parsed = JSON.parse(row.message);
          if (
            parsed.password === password &&
            (!role || parsed.role === role) &&
            (parsed.role === 'admin' || parsed.role === 'registration_clerk' || parsed.role === 'super_admin')
          ) {
            authenticatedRole = parsed.role as AdminRole;
            break;
          }
        } catch {
          // ignore malformed
        }
      }
    }

    if (!authenticatedRole) {
      return NextResponse.json({ error: 'Invalid admin credentials for the selected role.' }, { status: 401 });
    }

    const token = createAdminSessionToken(authenticatedRole);
    const response = NextResponse.json({
      success: true,
      role: authenticatedRole,
      roleLabel: ROLE_LABELS[authenticatedRole],
      message: 'Authentication successful',
    });

    response.cookies.set('sdp_admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7200,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Admin Login Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
