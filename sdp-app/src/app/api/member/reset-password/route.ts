import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseClient';
import { verifyOtpChallenge } from '@/lib/otp';
import { decodeMemberMeta, encodeMemberMessage } from '@/lib/memberMeta';

export async function POST(request: Request) {
  try {
    const { id_number, email, new_password, otp_code, challenge_token } = await request.json();

    if (!id_number || !email || !new_password) {
      return NextResponse.json({ error: 'National ID, email, and new password are required.' }, { status: 400 });
    }
    if (String(new_password).length < 6) {
      return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 });
    }

    const otpCheck = verifyOtpChallenge(challenge_token, otp_code, String(id_number).trim(), 'reset_password');
    if (!otpCheck.valid) {
      return NextResponse.json({ error: otpCheck.error }, { status: 401 });
    }

    const { data: member, error } = await supabaseServer
      .from('members')
      .select('*')
      .eq('id_number', String(id_number).trim())
      .eq('email', String(email).trim().toLowerCase())
      .maybeSingle();

    if (error || !member) {
      return NextResponse.json({ error: 'Verification details do not match our records.' }, { status: 401 });
    }

    const meta = decodeMemberMeta(member.message, member.name);
    meta.audit_history = [
      ...(meta.audit_history || []),
      {
        action: 'password_reset_otp',
        timestamp: new Date().toISOString(),
        method: 'otp_verified',
        details: 'Member portal password updated via OTP verification.',
      },
    ];

    const { error: updateError } = await supabaseServer
      .from('members')
      .update({ password: new_password, message: encodeMemberMessage(meta) })
      .eq('id', member.id);

    if (updateError) {
      console.error('Database update error during password reset:', updateError);
      return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (e) {
    console.error('Password reset error:', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
