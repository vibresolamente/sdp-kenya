import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';
import { getAdminSession, ROLE_PERMISSIONS } from '@/lib/adminAuth';
import { enrichMemberRecord } from '@/lib/memberMeta';

export async function GET(request: Request) {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!ROLE_PERMISSIONS.canExportUnmasked(session.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Only Super Admin is authorized to export unmasked member registers.' },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') ?? 'csv';

    const { data: members, error } = await supabaseServer
      .from('members')
      .select(
        'id, created_at, category, name, id_number, dob, sex, ethnicity, disability_status, religion, phone, email, county, constituency, ward, consent_agreed, message'
      )
      .order('created_at', { ascending: false });

    if (error) throw error;

    const exportRows = (members || []).map((row: any) => {
      const m = enrichMemberRecord(row);
      return {
        id: m.id,
        surname: m.surname,
        other_names: m.other_names,
        full_name: m.name,
        id_number: m.id_number,
        dob: m.dob,
        sex: m.sex,
        ethnicity: m.ethnicity,
        religion: m.religion,
        disability_status: m.disability_status,
        ncpwd_number: m.ncpwd_number,
        special_interest_group: m.sig,
        is_diaspora: m.is_diaspora ? 'Yes' : 'No',
        diaspora_country: m.diaspora_country,
        diaspora_city: m.diaspora_city,
        phone: m.phone,
        email: m.email,
        county: m.county,
        constituency: m.constituency,
        ward: m.ward,
        category: m.category,
        membership_status: m.membership_status,
        resigned_at: m.resigned_at || '',
        consent_agreed: m.consent_agreed,
        consent_timestamp: m.consent_log?.timestamp || m.created_at,
        created_at: m.created_at,
      };
    });

    // Audit the unmasked export
    try {
      await supabaseServer.from('contacts').insert({
        name: `[ADMIN-AUDIT] ${session.label}`,
        email: 'audit@sdpkenya.co.ke',
        subject: `ADMIN_AUDIT | bulk_unmasked_export_${format}`,
        message: JSON.stringify({
          type: 'ADMIN_AUDIT',
          action: `bulk_unmasked_export_${format}`,
          role: session.role,
          record_count: exportRows.length,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch {
      // non-fatal
    }

    if (format === 'json') {
      return new NextResponse(JSON.stringify(exportRows, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="sdp_members_unmasked_ppm1.json"',
        },
      });
    }

    if (exportRows.length === 0) {
      return new NextResponse('No members found', { status: 204 });
    }

    const headers = Object.keys(exportRows[0]);
    const csvRows = [
      headers.join(','),
      ...exportRows.map((row: Record<string, any>) =>
        headers
          .map((h) => {
            const val = row[h] ?? '';
            const str = String(val).replace(/"/g, '""');
            return /[,"\n\r]/.test(str) ? `"${str}"` : str;
          })
          .join(',')
      ),
    ];
    const csv = csvRows.join('\r\n');

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="sdp_members_unmasked_ppm1.csv"',
      },
    });
  } catch (error) {
    console.error('Admin Download Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
