import { NextResponse } from 'next/server';
import { addMember, supabaseServer } from '@/lib/db';
import { validateRegistrationPayload } from '@/lib/registrationData';
import { encodeMemberMessage } from '@/lib/memberMeta';

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const validation = validateRegistrationPayload(data, { requirePassword: true });
    if (!validation.valid || !validation.normalized) {
      return NextResponse.json(
        { error: validation.error || 'Validation failed. Please check all required fields.' },
        { status: 400 }
      );
    }

    const norm = validation.normalized;

    // Check if ID number already exists in SDP register
    const { data: existing } = await supabaseServer
      .from('members')
      .select('id, id_number, message')
      .eq('id_number', norm.id_number)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        {
          error:
            'This National ID number is already on the SDP Kenya statutory register. Please log in to the Member Portal or verify your status.',
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const userAgent = (request.headers.get('user-agent') || 'unknown').slice(0, 180);

    const consentStatement =
      'Declared Kenyan citizenship (18+), non-membership in any other political party, and consented to statutory data processing under the Political Parties Act (Cap. 7D / Cap. 70) and Data Protection Act.';

    const metaMessage = encodeMemberMessage({
      surname: norm.surname,
      other_names: norm.other_names,
      ncpwd_number: norm.ncpwd_number,
      sig: norm.sig,
      is_diaspora: norm.is_diaspora,
      diaspora_country: norm.diaspora_country,
      diaspora_city: norm.diaspora_city,
      membership_status: 'Active',
      notes: (data.message || '').trim(),
      consent_log: {
        agreed: true,
        timestamp: nowIso,
        version: 'PPM1-2026.1',
        method: 'digital_form_ppm1',
        ip,
        user_agent: userAgent,
        statement: consentStatement,
      },
      audit_history: [
        {
          action: 'registration_consent',
          timestamp: nowIso,
          method: 'digital_form_ppm1',
          ip,
          details: `Registered under ${norm.category} (${norm.is_diaspora ? `Diaspora: ${norm.diaspora_country}` : `${norm.county} / ${norm.constituency} / ${norm.ward}`}). SIG: ${norm.sig}.`,
        },
      ],
    });

    const created = await addMember({
      category: norm.category,
      name: norm.name,
      id_number: norm.id_number,
      dob: norm.dob,
      sex: norm.sex,
      ethnicity: norm.ethnicity,
      disability_status: norm.disability_status,
      religion: norm.religion,
      phone: norm.phone,
      email: norm.email,
      physical_address: norm.physical_address,
      county: norm.county,
      constituency: norm.constituency,
      ward: norm.ward,
      password: data.password,
      consent_agreed: true,
      message: metaMessage,
    });

    // Record separate immutable consent audit entry in contacts audit stream (best-effort)
    try {
      await supabaseServer.from('contacts').insert({
        name: `[CONSENT-AUDIT] ${norm.name}`,
        email: norm.email,
        subject: `CONSENT_LOG | registration_consent | ID:${norm.id_number}`,
        message: JSON.stringify({
          type: 'CONSENT_LOG',
          member_id: created?.id || null,
          id_number: norm.id_number,
          action: 'registration_consent',
          consent_version: 'PPM1-2026.1',
          method: 'digital_form_ppm1',
          ip,
          timestamp: nowIso,
          statement: consentStatement,
        }),
      });
    } catch {
      // Do not block registration if audit mirror insert fails
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Membership application received and consent logged successfully.',
        memberRef: created?.id ? `SDP-KE-${String(created.id).padStart(6, '0')}` : undefined,
        consentTimestamp: nowIso,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Membership POST Error:', error);

    if (error?.code === '23505') {
      return NextResponse.json(
        { error: 'This National ID number is already registered. Please log in instead.' },
        { status: 409 }
      );
    }

    return NextResponse.json({ error: 'Internal Server Error. Please try again.' }, { status: 500 });
  }
}
