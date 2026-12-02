import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/db';
import { createOtpChallenge, dispatchOtpEmail, OtpPurpose } from '@/lib/otp';
import { maskEmail } from '@/lib/memberMeta';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const purpose = body.purpose as OtpPurpose;

    if (!['edit_profile', 'resign_membership', 'reset_password'].includes(purpose)) {
      return NextResponse.json({ error: 'Invalid OTP action purpose.' }, { status: 400 });
    }

    let idNumber = (body.id_number || '').trim();

    // For logged-in member actions, resolve from session cookie if available
    if (purpose === 'edit_profile' || purpose === 'resign_membership') {
      const sessionCookie = cookies().get('sdp_member_session');
      if (sessionCookie?.value) {
        const { data: sessionMember } = await supabaseServer
          .from('members')
          .select('id, id_number, name, email')
          .eq('id', parseInt(sessionCookie.value, 10))
          .maybeSingle();
        if (sessionMember) {
          idNumber = sessionMember.id_number;
        }
      }
    }

    if (!idNumber) {
      return NextResponse.json({ error: 'National ID number is required to send an OTP.' }, { status: 400 });
    }

    const { data: member, error } = await supabaseServer
      .from('members')
      .select('id, id_number, name, email')
      .eq('id_number', idNumber)
      .maybeSingle();

    if (error || !member) {
      return NextResponse.json({ error: 'No member record found for that National ID.' }, { status: 404 });
    }

    if (purpose === 'reset_password' && body.email) {
      if ((member.email || '').toLowerCase() !== body.email.trim().toLowerCase()) {
        return NextResponse.json({ error: 'National ID and Email do not match our records.' }, { status: 401 });
      }
    }

    const { code, challengeToken, expiresAt } = createOtpChallenge(member.id_number, purpose);
    const dispatch = await dispatchOtpEmail(member.email || '', member.name || 'SDP Member', code, purpose);

    return NextResponse.json({
      success: true,
      challengeToken,
      expiresAt,
      channel: dispatch.channel,
      maskedDestination: maskEmail(member.email),
      // Provide fallback demo code only when SMTP email delivery is unavailable in local/sandbox environment
      ...(dispatch.channel === 'sandbox' ? { sandboxOtp: code } : {}),
      message:
        dispatch.channel === 'email'
          ? `A 6-digit OTP verification code has been sent to ${maskEmail(member.email)}.`
          : `SMTP email is not configured on this server; use the generated security OTP shown below to complete verification.`,
    });
  } catch (err) {
    console.error('OTP request error:', err);
    return NextResponse.json({ error: 'Failed to generate OTP.' }, { status: 500 });
  }
}
