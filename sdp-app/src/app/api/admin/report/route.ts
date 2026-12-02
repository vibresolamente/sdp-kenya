import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';
import { getAdminSession, ROLE_PERMISSIONS } from '@/lib/adminAuth';
import { enrichMemberRecord } from '@/lib/memberMeta';

export async function GET() {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!ROLE_PERMISSIONS.canExportUnmasked(session.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Unmasked bulk PPM1 register export is restricted to Super Admin.' },
      { status: 403 }
    );
  }

  const { data: rawMembers, error } = await supabaseServer
    .from('members')
    .select(
      'id, created_at, category, name, id_number, dob, sex, ethnicity, disability_status, religion, phone, email, county, constituency, ward, consent_agreed, message'
    )
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: 'Failed to export register' }, { status: 500 });
  }

  const members = rawMembers || [];
  if (members.length === 0) {
    return new NextResponse('No members found', { status: 404 });
  }

  const header = [
    'ID Number',
    'Surname',
    'Other Names',
    'Date of Birth',
    'Sex',
    'Ethnicity',
    'Disability Status',
    'NCPWD Number',
    'Religion',
    'Special Interest Group',
    'Diaspora Member',
    'Diaspora Country',
    'Diaspora City',
    'Phone Number',
    'Email',
    'County',
    'Constituency',
    'Ward',
    'Membership Category',
    'Membership Status',
    'Consent Timestamp',
    'Registered At',
  ].join(',');

  const rows = members.map((row: any) => {
    const m = enrichMemberRecord(row);
    const cols = [
      m.id_number || '',
      m.surname || '',
      m.other_names || '',
      m.dob || '',
      m.sex || '',
      m.ethnicity || '',
      m.disability_status || 'No',
      m.ncpwd_number || '',
      m.religion || '',
      m.sig || 'None',
      m.is_diaspora ? 'Yes' : 'No',
      m.diaspora_country || '',
      m.diaspora_city || '',
      m.phone || '',
      m.email || '',
      m.county || '',
      m.constituency || '',
      m.ward || '',
      m.category || 'Ordinary Membership',
      m.membership_status || 'Active',
      m.consent_log?.timestamp || m.created_at || '',
      m.created_at || '',
    ];
    return cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',');
  });

  // Record audit log for unmasked export
  try {
    await supabaseServer.from('contacts').insert({
      name: `[ADMIN-AUDIT] ${session.label}`,
      email: 'audit@sdpkenya.co.ke',
      subject: 'ADMIN_AUDIT | ppm1_unmasked_csv_export',
      message: JSON.stringify({
        type: 'ADMIN_AUDIT',
        action: 'ppm1_unmasked_csv_export',
        role: session.role,
        record_count: members.length,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch {
    // non-fatal
  }

  const csv = [header, ...rows].join('\r\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="SDP_Members_PPM1_Register.csv"',
    },
  });
}
