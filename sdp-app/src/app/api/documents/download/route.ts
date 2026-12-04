import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import { getAdminSession } from '@/lib/adminAuth';
import { supabaseServer } from '@/lib/db';

const DOC_FILES: Record<string, { filename: string; downloadName: string; contentType: string }> = {
  constitution: {
    filename: 'Constitution of The  Social Democratic Party of Kenya (SDP) -LATEST EDITION 2025 (2) (2).docx',
    downloadName: 'SDP_Kenya_Constitution_2025.docx',
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  'elections-rules': {
    filename: 'The Social Democratic Party of Kenya (SDP) ELECTIONS  &  NOMINATION RULES - LATEST (2).doc',
    downloadName: 'SDP_Kenya_Elections_and_Nomination_Rules_2025.doc',
    contentType: 'application/msword',
  },
  ideology: {
    filename: 'IDEOLOGY STATEMENT (1).docx',
    downloadName: 'SDP_Kenya_Ideology_Statement.docx',
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get('id') || '').trim();
    const doc = DOC_FILES[id];

    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    if (id === 'constitution') {
      const adminSession = await getAdminSession();
      let authorized = Boolean(adminSession);

      if (!authorized) {
        let lookupId = (searchParams.get('id_number') || '').trim();
        let lookupPhone = (searchParams.get('phone') || '').trim();

        const memberCookie = cookies().get('sdp_member_session');
        if (memberCookie?.value) {
          const { data: memberRow } = await supabaseServer
            .from('members')
            .select('id_number, phone')
            .eq('id', parseInt(memberCookie.value, 10))
            .maybeSingle();
          if (memberRow) {
            lookupId = lookupId || (memberRow.id_number || '').trim();
            lookupPhone = lookupPhone || (memberRow.phone || '').trim();
          }
        }

        if (lookupId || lookupPhone) {
          const { data: reqRows } = await supabaseServer
            .from('contacts')
            .select('message')
            .like('subject', 'DOC_REQUEST |%')
            .order('created_at', { ascending: false })
            .limit(100);

          authorized = (reqRows || []).some((r: any) => {
            try {
              const p = JSON.parse(r.message);
              if (p.document_id !== 'constitution') return false;
              if (p.status !== 'Approved (Full Access Granted)') return false;
              const idMatch = lookupId && p.member_id_number && String(p.member_id_number).trim() === lookupId;
              const phoneMatch = lookupPhone && p.requester_phone && String(p.requester_phone).trim() === lookupPhone;
              return Boolean(idMatch || phoneMatch);
            } catch {
              return false;
            }
          });
        }
      }

      if (!authorized) {
        return NextResponse.json(
          { error: 'The SDP Kenya Constitution is confidential. Admin authorization is required to download the full document.' },
          { status: 403 }
        );
      }
    }

    const candidates = [
      path.join(process.cwd(), 'documents', doc.filename),
      path.join(process.cwd(), 'sdp-app', 'documents', doc.filename),
      path.join(process.cwd(), 'private_documents', doc.downloadName),
    ];

    const filePath = candidates.find((p) => fs.existsSync(p));
    if (!filePath) {
      return NextResponse.json({ error: 'Document file not found on server.' }, { status: 404 });
    }

    const buffer = fs.readFileSync(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': doc.contentType,
        'Content-Disposition': `attachment; filename="${doc.downloadName}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Document download error:', err);
    return NextResponse.json({ error: 'Failed to download document.' }, { status: 500 });
  }
}
