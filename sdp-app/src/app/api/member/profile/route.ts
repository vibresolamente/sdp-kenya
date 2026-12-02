import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { supabaseServer } from '@/lib/db';
import { verifyOtpChallenge } from '@/lib/otp';
import { decodeMemberMeta, encodeMemberMessage, enrichMemberRecord } from '@/lib/memberMeta';
import { KENYA_LOCATIONS } from '@/lib/registrationData';

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const {
      otp_code,
      challenge_token,
      phone,
      email,
      county,
      constituency,
      ward,
      is_diaspora,
      diaspora_country,
      diaspora_city,
      sig,
    } = body;

    const sessionCookie = cookies().get('sdp_member_session');
    let memberId = sessionCookie?.value ? parseInt(sessionCookie.value, 10) : null;

    let member: any = null;
    if (memberId) {
      const { data } = await supabaseServer.from('members').select('*').eq('id', memberId).maybeSingle();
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
      return NextResponse.json({ error: 'Member session not found. Please log in.' }, { status: 401 });
    }

    const meta = decodeMemberMeta(member.message, member.name);
    if (meta.membership_status === 'Resigned') {
      return NextResponse.json(
        { error: 'This membership record has formally resigned/exited and cannot be edited.' },
        { status: 403 }
      );
    }

    const otpCheck = verifyOtpChallenge(challenge_token, otp_code, member.id_number, 'edit_profile');
    if (!otpCheck.valid) {
      return NextResponse.json({ error: otpCheck.error }, { status: 401 });
    }

    const cleanPhone = (phone ?? member.phone ?? '').trim().replace(/[\s()-]/g, '');
    const cleanEmail = (email ?? member.email ?? '').trim().toLowerCase();
    const diasporaFlag =
      is_diaspora === true || is_diaspora === 'true' || (is_diaspora === undefined && meta.is_diaspora);

    if (diasporaFlag) {
      if (!/^\+?\d{8,15}$/.test(cleanPhone)) {
        return NextResponse.json({ error: 'Invalid international phone number.' }, { status: 400 });
      }
    } else {
      if (!/^(\+?254|0)[17]\d{8}$/.test(cleanPhone)) {
        return NextResponse.json(
          { error: 'Phone must be a valid Kenyan mobile number (e.g. 0712345678).' },
          { status: 400 }
        );
      }
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    let nextCounty = (county ?? member.county ?? '').trim();
    let nextConstituency = (constituency ?? member.constituency ?? '').trim();
    let nextWard = (ward ?? member.ward ?? '').trim();

    if (diasporaFlag) {
      const dCountry = (diaspora_country ?? meta.diaspora_country ?? '').trim();
      const dCity = (diaspora_city ?? meta.diaspora_city ?? '').trim();
      if (!dCountry || !dCity) {
        return NextResponse.json({ error: 'Diaspora country and city are required.' }, { status: 400 });
      }
      nextCounty = nextCounty || 'Diaspora';
      nextConstituency = dCountry;
      nextWard = dCity;
      meta.is_diaspora = true;
      meta.diaspora_country = dCountry;
      meta.diaspora_city = dCity;
    } else {
      if (
        !KENYA_LOCATIONS[nextCounty] ||
        !KENYA_LOCATIONS[nextCounty][nextConstituency] ||
        !KENYA_LOCATIONS[nextCounty][nextConstituency].includes(nextWard)
      ) {
        return NextResponse.json(
          { error: 'Please select a valid matching County, Constituency, and Ward.' },
          { status: 400 }
        );
      }
      meta.is_diaspora = false;
      meta.diaspora_country = '';
      meta.diaspora_city = '';
    }

    const nextSig = (sig ?? meta.sig ?? 'None').trim();
    if (member.sex === 'Male' && nextSig === 'Women') {
      return NextResponse.json(
        { error: 'A member whose Sex is Male cannot select the Women Special Interest Group.' },
        { status: 400 }
      );
    }
    meta.sig = nextSig;

    const nowIso = new Date().toISOString();
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    meta.audit_history = [
      ...(meta.audit_history || []),
      {
        action: 'profile_rectification_otp',
        timestamp: nowIso,
        method: 'otp_verified_self_service',
        ip,
        details: `Updated contact/location details (${nextCounty} / ${nextConstituency} / ${nextWard}).`,
      },
    ];

    const updatedPayload = {
      phone: cleanPhone,
      email: cleanEmail,
      county: nextCounty,
      constituency: nextConstituency,
      ward: nextWard,
      physical_address: meta.is_diaspora ? `Diaspora: ${meta.diaspora_city}, ${meta.diaspora_country}` : '',
      message: encodeMemberMessage(meta),
    };

    const { data: updated, error: updateErr } = await supabaseServer
      .from('members')
      .update(updatedPayload)
      .eq('id', member.id)
      .select('*')
      .single();

    if (updateErr) throw updateErr;

    try {
      await supabaseServer.from('contacts').insert({
        name: `[CONSENT-AUDIT] ${member.name}`,
        email: cleanEmail,
        subject: `CONSENT_LOG | profile_rectification_otp | ID:${member.id_number}`,
        message: JSON.stringify({
          type: 'CONSENT_LOG',
          member_id: member.id,
          id_number: member.id_number,
          action: 'profile_rectification_otp',
          method: 'otp_verified_self_service',
          ip,
          timestamp: nowIso,
        }),
      });
    } catch {
      // ignore audit mirror failure
    }

    const enriched = enrichMemberRecord(updated);
    delete enriched.password;

    return NextResponse.json({
      success: true,
      message: 'Your particulars have been updated and logged under Data Protection Act rectification rights.',
      member: enriched,
    });
  } catch (err) {
    console.error('Member profile update error:', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
