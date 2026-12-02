import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';
import { sendContactEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      requester_name,
      requester_email,
      requester_phone,
      member_id_number,
      document_id,
      document_title,
      purpose,
    } = body;

    if (!requester_name || !requester_email || !document_id || !purpose) {
      return NextResponse.json(
        { error: 'Full name, email, requested document, and purpose are required.' },
        { status: 400 }
      );
    }

    const payload = {
      type: 'DOC_REQUEST',
      status: 'Pending Review',
      requester_name: requester_name.trim(),
      requester_email: requester_email.trim().toLowerCase(),
      requester_phone: (requester_phone || '').trim(),
      member_id_number: (member_id_number || '').trim(),
      document_id: document_id.trim(),
      document_title: (document_title || document_id).trim(),
      purpose: purpose.trim(),
      requested_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseServer
      .from('contacts')
      .insert({
        name: `[DOC-REQUEST] ${payload.requester_name}`,
        email: payload.requester_email,
        subject: `DOC_REQUEST | ${payload.document_title}`,
        message: JSON.stringify(payload),
      })
      .select()
      .single();

    if (error) throw error;

    await sendContactEmail(
      payload.requester_name,
      payload.requester_email,
      `Document Access Request: ${payload.document_title}`,
      `Member ID: ${payload.member_id_number || 'Non-member'}\nPhone: ${payload.requester_phone}\nPurpose: ${payload.purpose}`
    ).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        requestId: data?.id,
        message:
          'Your request for the full SDP document has been logged for Secretariat Super Admin verification and approval.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Document request error:', err);
    return NextResponse.json({ error: 'Failed to submit document access request.' }, { status: 500 });
  }
}
