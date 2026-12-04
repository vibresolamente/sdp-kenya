import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';
import { getAdminSession, ROLE_PERMISSIONS } from '@/lib/adminAuth';
import {
  enrichMemberRecord,
  maskEmail,
  maskIdNumber,
  maskNcpwd,
  maskPhone,
} from '@/lib/memberMeta';

export async function GET() {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data: rawMembers, error: membersError } = await supabaseServer
      .from('members')
      .select(
        'id, created_at, updated_at, category, name, id_number, dob, sex, ethnicity, disability_status, religion, phone, email, physical_address, county, constituency, ward, consent_agreed, message'
      )
      .order('created_at', { ascending: false });

    if (membersError) throw membersError;

    const { data: rawContacts, error: contactsError } = await supabaseServer
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (contactsError) throw contactsError;

    const { data: volunteers, error: volunteersError } = await supabaseServer
      .from('volunteers')
      .select('*')
      .order('created_at', { ascending: false });
    if (volunteersError && volunteersError.code !== '42P01') {
      console.warn('Volunteers table fetch error:', volunteersError);
    }

    const { data: media, error: mediaError } = await supabaseServer
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });
    if (mediaError && mediaError.code !== '42P01') {
      console.warn('Media table fetch error:', mediaError);
    }

    // Separate normal contact inquiries vs. document requests vs. consent/audit logs vs. admin users
    const contacts: any[] = [];
    const docRequests: any[] = [];
    const auditLogs: any[] = [];
    const adminUsers: any[] = [];

    for (const c of rawContacts || []) {
      const subj = c.subject || '';
      if (subj.startsWith('ARCHIVE_BACKUP |')) {
        continue;
      } else if (subj.startsWith('ADMIN_USER |')) {
        if (session.role === 'super_admin') {
          try {
            const parsed = JSON.parse(c.message);
            adminUsers.push({
              id: c.id,
              name: parsed.name,
              email: parsed.email,
              role: parsed.role,
              created_at: parsed.created_at || c.created_at,
            });
          } catch {
            // ignore
          }
        }
      } else if (subj.startsWith('DOC_REQUEST |')) {
        try {
          const parsed = JSON.parse(c.message);
          docRequests.push({ id: c.id, created_at: c.created_at, ...parsed });
        } catch {
          docRequests.push({ id: c.id, created_at: c.created_at, requester_name: c.name, requester_email: c.email, document_title: subj, purpose: c.message, status: 'Pending Review' });
        }
      } else if (subj.startsWith('CONSENT_LOG |') || subj.startsWith('ADMIN_AUDIT |')) {
        try {
          const parsed = JSON.parse(c.message);
          auditLogs.push({ id: c.id, created_at: c.created_at, ...parsed });
        } catch {
          auditLogs.push({ id: c.id, created_at: c.created_at, action: subj, details: c.message });
        }
      } else {
        contacts.push(c);
      }
    }

    // Build masked on-screen member records & append embedded consent logs
    const maskedMembers = (rawMembers || []).map((row: any) => {
      const enriched = enrichMemberRecord(row);
      const consentEntry = {
        id: `m-${enriched.id}`,
        member_id: enriched.id,
        id_number_masked: maskIdNumber(enriched.id_number),
        member_name: enriched.name,
        action: enriched.membership_status === 'Resigned' ? 'formal_resignation_otp' : 'registration_consent',
        method: enriched.consent_log?.method || 'digital_form_ppm1',
        consent_version: enriched.consent_log?.version || 'PPM1-2026.1',
        timestamp: enriched.consent_log?.timestamp || enriched.created_at,
        ip: enriched.consent_log?.ip || 'recorded',
        details: enriched.membership_status === 'Resigned'
          ? `Resigned on ${enriched.resigned_at}: ${enriched.resign_reason || 'Voluntary exit'}`
          : `Consent agreed (${enriched.consent_log?.statement ? 'Statutory Declaration' : 'Form PPM1'})`,
      };

      // Avoid duplicates if audit mirror already has entry
      if (!auditLogs.some((a) => a.member_id === enriched.id && a.action === 'registration_consent')) {
        auditLogs.push(consentEntry);
      }

      return {
        id: enriched.id,
        created_at: enriched.created_at,
        category: enriched.category,
        name: enriched.name,
        surname: enriched.surname,
        other_names: enriched.other_names,
        id_number_masked: maskIdNumber(enriched.id_number),
        dob: enriched.dob,
        sex: enriched.sex,
        ethnicity: enriched.ethnicity,
        religion: enriched.religion,
        disability_status: enriched.ncpwd_number
          ? `Yes (NCPWD: ${maskNcpwd(enriched.ncpwd_number)})`
          : enriched.disability_status || 'No',
        sig: enriched.sig,
        is_diaspora: enriched.is_diaspora,
        diaspora_country: enriched.diaspora_country,
        diaspora_city: enriched.diaspora_city,
        phone_masked: maskPhone(enriched.phone),
        email_masked: maskEmail(enriched.email),
        county: enriched.county,
        constituency: enriched.constituency,
        ward: enriched.ward,
        membership_status: enriched.membership_status,
        resigned_at: enriched.resigned_at,
        consent_agreed: enriched.consent_agreed,
        consent_timestamp: enriched.consent_log?.timestamp || enriched.created_at,
      };
    });

    auditLogs.sort((a, b) => new Date(b.timestamp || b.created_at).getTime() - new Date(a.timestamp || a.created_at).getTime());

    return NextResponse.json({
      session: {
        role: session.role,
        label: session.label,
        permissions: {
          canExportUnmasked: ROLE_PERMISSIONS.canExportUnmasked(session.role),
          canRevealPII: ROLE_PERMISSIONS.canRevealPII(session.role),
          canDeleteOrArchive: ROLE_PERMISSIONS.canDeleteOrArchive(session.role),
          canApproveDocRequests: ROLE_PERMISSIONS.canApproveDocRequests(session.role),
          canManageGovernance: ROLE_PERMISSIONS.canManageGovernance(session.role),
          canAddMember: ROLE_PERMISSIONS.canAddMember(session.role),
          canManageMediaAndInquiries: ROLE_PERMISSIONS.canManageMediaAndInquiries(session.role),
        },
      },
      members: maskedMembers,
      contacts,
      volunteers: volunteers || [],
      media: media || [],
      docRequests,
      auditLogs,
      adminUsers,
    });
  } catch (error) {
    console.error('Fetch Admin Data Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const payload = await request.json();
    const { action, table, data } = payload;

    // Disable casual bulk wiping of member statutory records
    if (action === 'clear_members') {
      return NextResponse.json(
        {
          error:
            'Statutory Safeguard: Bulk deletion of the Party Membership Register is disabled. Members must formally resign via OTP self-exit or Super Admin archival.',
        },
        { status: 403 }
      );
    }

    if (action) {
      if (!ROLE_PERMISSIONS.canDeleteOrArchive(session.role)) {
        return NextResponse.json(
          { error: 'Forbidden: Only Super Admin can clear non-member operational logs.' },
          { status: 403 }
        );
      }
      if (action === 'delete_record' && table && payload.id) {
        const { data: result, error } = await supabaseServer
          .from(table)
          .delete()
          .eq('id', payload.id)
          .select();
        if (error) throw error;
        return NextResponse.json({ success: true, deleted: result }, { status: 200 });
      }
      const tableMap: Record<string, string> = {
        clear_contacts: 'contacts',
        clear_volunteers: 'volunteers',
      };
      const targetTable = tableMap[action];
      if (!targetTable) {
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
      }
      const { error } = await supabaseServer.from(targetTable).delete().neq('id', 0);
      if (error) throw error;
      return NextResponse.json({ success: true }, { status: 200 });
    }

    if (!table || !data) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    if (table === 'media' && !ROLE_PERMISSIONS.canManageMediaAndInquiries(session.role)) {
      return NextResponse.json({ error: 'Forbidden for your role.' }, { status: 403 });
    }

    const { data: result, error } = await supabaseServer.from(table).insert(data).select();
    if (error) throw error;
    return NextResponse.json({ success: true, inserted: result }, { status: 201 });
  } catch (error) {
    console.error('Admin Data POST Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!ROLE_PERMISSIONS.canDeleteOrArchive(session.role)) {
    return NextResponse.json(
      { error: 'Forbidden: Only Super Admin can remove non-statutory entries or archive records.' },
      { status: 403 }
    );
  }

  try {
    const { table, id } = await request.json();
    if (!table || !id) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const { data: result, error } = await supabaseServer.from(table).delete().eq('id', id).select();
    if (error) throw error;

    if (table === 'members') {
      try {
        await supabaseServer.from('contacts').insert({
          name: `[ADMIN-AUDIT] ${session.role}`,
          email: 'admin@sdpkenya.co.ke',
          subject: `ADMIN_AUDIT | delete_member | ID:${id}`,
          message: JSON.stringify({
            type: 'ADMIN_AUDIT',
            action: 'delete_member',
            admin: session.role,
            role: session.role,
            deleted_member_id: id,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch {
        // ignore audit mirror failure
      }
    }

    return NextResponse.json({ success: true, deleted: result }, { status: 200 });
  } catch (error) {
    console.error('Admin Data DELETE Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
