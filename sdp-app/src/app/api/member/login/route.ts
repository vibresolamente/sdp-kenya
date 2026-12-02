import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseClient';
import { enrichMemberRecord } from '@/lib/memberMeta';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = (body.id_number || body.email || body.username || '').trim();
    const password = (body.password || '').trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: 'National ID number (or Email) and password are required.' },
        { status: 400 }
      );
    }

    let member: any = null;
    let error: any = null;

    const selectCols =
      'id, name, id_number, dob, sex, ethnicity, religion, disability_status, phone, email, physical_address, county, constituency, ward, category, password, consent_agreed, message, created_at';

    const resId = await supabaseServer
      .from('members')
      .select(selectCols)
      .eq('id_number', identifier)
      .maybeSingle();

    if (resId.data) {
      member = resId.data;
    } else {
      const resEmail = await supabaseServer
        .from('members')
        .select(selectCols)
        .eq('email', identifier.toLowerCase())
        .maybeSingle();
      if (resEmail.data) {
        member = resEmail.data;
      }
      error = resEmail.error;
    }

    if (error && error.code !== 'PGRST116') {
      console.error('Database error during login:', error);
      return NextResponse.json({ error: 'Internal Server Error.' }, { status: 500 });
    }

    if (!member) {
      return NextResponse.json(
        { error: 'No member account found with those credentials. Please check your National ID / Email or register.' },
        { status: 401 }
      );
    }

    if (member.password !== password) {
      return NextResponse.json(
        { error: 'Incorrect password. Please verify and try again.' },
        { status: 401 }
      );
    }

    const enriched = enrichMemberRecord(member);
    delete enriched.password;

    const userId = String(member.id);
    const response = NextResponse.json({
      success: true,
      message: 'Logged in successfully.',
      userId,
      member: enriched,
    });

    response.cookies.set('sdp_member_session', userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (e) {
    console.error('Member login error:', e);
    return NextResponse.json({ error: 'Internal Server Error.' }, { status: 500 });
  }
}
