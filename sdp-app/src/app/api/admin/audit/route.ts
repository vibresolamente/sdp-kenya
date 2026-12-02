import { NextResponse } from 'next/server';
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
    const { action, member_id, request_id, decision } = body;

    // 1. Audited PII reveal for Super Admin
    if (action === 'reveal_member') {
      if (!ROLE_PERMISSIONS.canRevealPII(session.role)) {
        return NextResponse.json(
          { error: 'Forbidden: Only Super Admin can unmask personal records on screen.' },
          { status: 403 }
        );
      }

      const { data: row, error } = await supabaseServer
        .from('members')
        .select('id, name, id_number, phone, email, disability_status, message')
        .eq('id', member_id)
        .maybeSingle();

      if (error || !row) {
        return NextResponse.json({ error: 'Member not found' }, { status: 404 });
      }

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
        return NextResponse.json(
          { error: 'Forbidden: Only Super Admin can approve or reject document access requests.' },
          { status: 403 }
        );
      }

      const { data: reqRow, error: fetchErr } = await supabaseServer
        .from('contacts')
        .select('*')
        .eq('id', request_id)
        .maybeSingle();

      if (fetchErr || !reqRow) {
        return NextResponse.json({ error: 'Request not found' }, { status: 404 });
      }

      let parsed: Record<string, any> = {};
      try {
        parsed = JSON.parse(reqRow.message);
      } catch {
        parsed = { raw: reqRow.message };
      }

      parsed.status = decision === 'approve' ? 'Approved (Full Access Granted)' : 'Declined';
      parsed.reviewed_by = session.label;
      parsed.reviewed_at = new Date().toISOString();

      await supabaseServer
        .from('contacts')
        .update({ message: JSON.stringify(parsed) })
        .eq('id', request_id);

      return NextResponse.json({ success: true, status: parsed.status });
    }

    return NextResponse.json({ error: 'Unknown audit action' }, { status: 400 });
  } catch (err) {
    console.error('Admin audit route error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
