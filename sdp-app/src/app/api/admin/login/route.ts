import { NextResponse } from 'next/server';
import {
  createAdminSessionToken,
  ROLE_LABELS,
  verifyAdminCredentials,
} from '@/lib/adminAuth';

export async function POST(request: Request) {
  try {
    const { password, role } = await request.json();

    const check = verifyAdminCredentials(role, password || '');
    if (!check.valid || !check.role) {
      return NextResponse.json({ error: 'Invalid admin credentials for the selected role.' }, { status: 401 });
    }

    const token = createAdminSessionToken(check.role);
    const response = NextResponse.json({
      success: true,
      role: check.role,
      roleLabel: ROLE_LABELS[check.role],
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
