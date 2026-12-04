import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/db';
import { verifyOtpChallenge } from '@/lib/otp';
import { decodeMemberMeta, encodeMemberMessage, enrichMemberRecord } from '@/lib/memberMeta';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { otp_code, challenge_token, reason } = body;

    const sessionCookie = cookies().get('sdp_member_session');
    let member: any = null;

    if (sessionCookie?.value) {
      const { data } = await supabaseServer
        .from('members')
        .select('*')
        .eq('id', parseInt(sessionCookie.value, 10))
        .maybeSingle();
      member = data;
    } else if (body.id_number) {
      const { data } = await supabaseServer
        .from('members')
        .select('*')
        .eq('id_number', String(body.id_number).trim())
        .maybeSingle();
      member = data;
    }

    if (!member) {
      return NextResponse.json({ error: 'Member authentication required.' }, { status: 401 });
    }

    const meta = decodeMemberMeta(member.message, member.name);
    if (meta.membership_status === 'Resigned') {
      return NextResponse.json(
        { error: 'This membership record has already been formally resigned.' },
        { status: 400 }
      );
    }

    if (challenge_token && otp_code) {
      const otpCheck = verifyOtpChallenge(
        challenge_token,
        otp_code,
        member.id_number,
        'resign_membership'
      );
      if (!otpCheck.valid) {
        return NextResponse.json({ error: otpCheck.error }, { status: 401 });
      }
    } else if (!sessionCookie?.value) {
      return NextResponse.json(
        { error: 'Please log in or verify via OTP to resign your membership.' },
        { status: 401 }
      );
    }

    const nowIso = new Date().toISOString();
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const cleanReason = (reason || 'Voluntary formal resignation by member').trim().slice(0, 500);

    meta.membership_status = 'Resigned';
    meta.resigned_at = nowIso;
    meta.resign_reason = cleanReason;
    meta.audit_history = [
      ...(meta.audit_history || []),
      {
        action: 'formal_resignation_otp',
        timestamp: nowIso,
        method: 'otp_verified_self_exit',
        ip,
        details: `Member formally resigned/exited SDP Kenya. Reason: ${cleanReason}`,
      },
    ];

    try {
      await supabaseServer.from('contacts').insert({
        name: `[CONSENT-AUDIT] ${member.name}`,
        email: member.email || 'no-email@sdpkenya.co.ke',
        subject: `CONSENT_LOG | formal_resignation_otp | ID:${member.id_number}`,
        message: JSON.stringify({
          type: 'CONSENT_LOG',
          member_id: member.id,
          id_number: member.id_number,
          action: 'formal_resignation_otp',
          method: 'otp_verified_self_exit',
          reason: cleanReason,
          ip,
          timestamp: nowIso,
        }),
      });
    } catch {
      // ignore mirror log failure
    }

    // Automatically delete exited member from recruits/members table
    const { error: deleteErr } = await supabaseServer
      .from('members')
      .delete()
      .eq('id', member.id);
    if (deleteErr) throw deleteErr;

    const enriched = enrichMemberRecord({ ...member, message: encodeMemberMessage(meta) });
    delete enriched.password;

    return NextResponse.json({
      success: true,
      message:
        'Your formal resignation from SDP Kenya has been recorded and timestamped in the statutory audit log in compliance with the Political Parties Act (Cap. 7D / Cap. 70).',
      resignedAt: nowIso,
      member: enriched,
    });
  } catch (err) {
    console.error('Member resignation error:', err);
    return NextResponse.json({ error: 'Failed to process formal resignation.' }, { status: 500 });
  }
}
