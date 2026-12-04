import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabaseServer } from '@/lib/db';
import { getAdminSession, ROLE_PERMISSIONS } from '@/lib/adminAuth';
import { enrichMemberRecord } from '@/lib/memberMeta';

export async function POST(request: Request) {
  const session = getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, member_id, request_id, decision, table, id, name, email, role } = body;

    // 1. Audited PII reveal for Super Admin
    if (action === 'reveal_member') {
      if (!ROLE_PERMISSIONS.canRevealPII(session.role)) {
        return NextResponse.json({ error: 'Forbidden: Only Super Admin can unmask personal records.' }, { status: 403 });
      }
      const { data: row, error } = await supabaseServer
        .from('members')
        .select('id, name, id_number, phone, email, disability_status, message')
        .eq('id', member_id)
        .maybeSingle();

      if (error || !row) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

      const enriched = enrichMemberRecord(row);
      await supabaseServer.from('contacts').insert({
        name: `[ADMIN-AUDIT] ${session.label}`,
        email: 'audit@sdpkenya.co.ke',
        subject: `ADMIN_AUDIT | pii_reveal | Member:${member_id}`,
        message: JSON.stringify({
          type: 'ADMIN_AUDIT',
          action: 'pii_reveal',
          role: session.role,
          member_id,
          timestamp: new Date().toISOString(),
        }),
      });

      return NextResponse.json({
        success: true,
        unmasked: {
          id_number: enriched.id_number,
          phone: enriched.phone,
          email: enriched.email,
          ncpwd_number: enriched.ncpwd_number,
        },
      });
    }

    // 2. Document request approval/rejection
    if (action === 'review_doc_request') {
      if (!ROLE_PERMISSIONS.canApproveDocRequests(session.role)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const { data: reqRow, error: fetchErr } = await supabaseServer
        .from('contacts')
        .select('*')
        .eq('id', request_id)
        .maybeSingle();

      if (fetchErr || !reqRow) return NextResponse.json({ error: 'Request not found' }, { status: 404 });

      let parsed: Record<string, any> = {};
      try {
        parsed = JSON.parse(reqRow.message);
      } catch {
        parsed = { raw: reqRow.message };
      }

      parsed.status = decision === 'approve' ? 'Approved (Full Access Granted)' : 'Declined';
      parsed.reviewed_by = session.label;
      parsed.reviewed_at = new Date().toISOString();

      await supabaseServer.from('contacts').update({ message: JSON.stringify(parsed) }).eq('id', request_id);
      return NextResponse.json({ success: true, status: parsed.status });
    }

    // 3. Register Authorized Admin User with auto-generated password
    if (action === 'create_admin_user') {
      if (!ROLE_PERMISSIONS.canManageGovernance(session.role)) {
        return NextResponse.json({ error: 'Forbidden: Only Super Admin can register admin users.' }, { status: 403 });
      }
      if (!name || !email || !['admin', 'registration_clerk'].includes(role)) {
        return NextResponse.json({ error: 'Name, email, and valid role (admin or registration_clerk) are required.' }, { status: 400 });
      }
      const prefix = role === 'admin' ? 'SDP-ADM' : 'SDP-CLK';
      const generatedPassword = `${prefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      await supabaseServer.from('contacts').insert({
        name: `[ADMIN-USER] ${name.trim()}`,
        email: email.trim().toLowerCase(),
        subject: `ADMIN_USER | ${role}`,
        message: JSON.stringify({
          type: 'ADMIN_USER',
          name: name.trim(),
          email: email.trim().toLowerCase(),
          role,
          password: generatedPassword,
          created_by: session.label,
          created_at: new Date().toISOString(),
        }),
      });

      return NextResponse.json({
        success: true,
        user: { name: name.trim(), email: email.trim().toLowerCase(), role, generatedPassword },
      });
    }

    // 4. Delete individual or whole table with automatic archive backup
    if (action === 'delete_record' || action === 'clear_table') {
      if (!ROLE_PERMISSIONS.canDeleteOrArchive(session.role)) {
        return NextResponse.json({ error: 'Forbidden: Only Super Admin can delete or clear records.' }, { status: 403 });
      }
      if (!['members', 'contacts', 'volunteers'].includes(table)) {
        return NextResponse.json({ error: 'Invalid table' }, { status: 400 });
      }

      if (action === 'delete_record' && id) {
        const { data: existing } = await supabaseServer.from(table).select('*').eq('id', id).maybeSingle();
        if (existing) {
          await supabaseServer.from('contacts').insert({
            name: `[ARCHIVE_BACKUP] ${table}`,
            email: 'archive@sdpkenya.co.ke',
            subject: `ARCHIVE_BACKUP | ${table}`,
            message: JSON.stringify({ table, records: [existing], archived_at: new Date().toISOString() }),
          });
          const { error: delErr } = await supabaseServer.from(table).delete().eq('id', id);
          if (delErr) {
            return NextResponse.json({ error: delErr.message }, { status: 500 });
          }
        }
        return NextResponse.json({ success: true });
      }

      if (action === 'clear_table') {
        let query = supabaseServer.from(table).select('*');
        if (table === 'contacts') {
          query = query
            .not('subject', 'like', 'ARCHIVE_BACKUP |%')
            .not('subject', 'like', 'ADMIN_USER |%')
            .not('subject', 'like', 'DOC_REQUEST |%')
            .not('subject', 'like', 'CONSENT_LOG |%')
            .not('subject', 'like', 'ADMIN_AUDIT |%');
        }
        const { data: rows } = await query;
        if (rows && rows.length > 0) {
          await supabaseServer.from('contacts').insert({
            name: `[ARCHIVE_BACKUP] ${table}`,
            email: 'archive@sdpkenya.co.ke',
            subject: `ARCHIVE_BACKUP | ${table}`,
            message: JSON.stringify({ table, records: rows, archived_at: new Date().toISOString() }),
          });
          const ids = rows.map((r: any) => r.id).filter(Boolean);
          if (ids.length > 0) {
            await supabaseServer.from(table).delete().in('id', ids);
          }
        }
        return NextResponse.json({ success: true, archivedCount: rows?.length || 0 });
      }
    }

    // 5. Retrieve / Restore old archived data
    if (action === 'restore_archive') {
      if (!ROLE_PERMISSIONS.canDeleteOrArchive(session.role)) {
        return NextResponse.json({ error: 'Forbidden: Only Super Admin can restore archived records.' }, { status: 403 });
      }
      if (!['members', 'contacts', 'volunteers'].includes(table)) {
        return NextResponse.json({ error: 'Invalid table' }, { status: 400 });
      }

      const { data: backups } = await supabaseServer
        .from('contacts')
        .select('*')
        .eq('subject', `ARCHIVE_BACKUP | ${table}`)
        .order('created_at', { ascending: false });

      if (!backups || backups.length === 0) {
        return NextResponse.json({ error: `No archived ${table} records found to retrieve.` }, { status: 404 });
      }

      let restored = 0;
      for (const b of backups) {
        try {
          const parsed = JSON.parse(b.message);
          const recs = (parsed.records || []).map((r: any) => {
            const copy = { ...r };
            delete copy.id;
            return copy;
          });
          if (recs.length > 0) {
            const { error: insErr } = await supabaseServer.from(table).insert(recs);
            if (!insErr) restored += recs.length;
          }
          await supabaseServer.from('contacts').delete().eq('id', b.id);
        } catch {
          // skip malformed
        }
      }

      return NextResponse.json({ success: true, restored });
    }

    return NextResponse.json({ error: 'Unknown audit action' }, { status: 400 });
  } catch (err) {
    console.error('Admin audit route error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
