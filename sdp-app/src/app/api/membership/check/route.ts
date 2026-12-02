import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/db';
import { enrichMemberRecord } from '@/lib/memberMeta';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idNumber = (searchParams.get('id_number') || '').trim();

    if (!/^\d{6,10}$/.test(idNumber)) {
      return NextResponse.json(
        { error: 'Please enter a valid numeric National ID (6 to 10 digits).' },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseServer
      .from('members')
      .select('id, name, id_number, category, county, constituency, ward, created_at, message')
      .eq('id_number', idNumber)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Membership check error:', error);
      return NextResponse.json({ error: 'Unable to check membership register right now.' }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({
        registeredInSdp: false,
        idNumber,
        status: 'NOT REGISTERED IN SDP REGISTER',
        eligibleToProceed: true,
        message:
          'No existing SDP Kenya record was found for this National ID. Please also confirm on the official ORPP / eCitizen portal (or USSD *509#) that you are not registered in any other political party before submitting Form PPM1.',
      });
    }

    const enriched = enrichMemberRecord(data);
    const isResigned = enriched.membership_status === 'Resigned';

    return NextResponse.json({
      registeredInSdp: true,
      idNumber,
      status: isResigned ? 'FORMALLY RESIGNED / EXITED' : 'ACTIVE SDP MEMBER',
      membershipStatus: enriched.membership_status,
      eligibleToProceed: false,
      category: enriched.category,
      county: enriched.county,
      registrationRef: `SDP-KE-${String(enriched.id).padStart(6, '0')}`,
      resignedAt: enriched.resigned_at,
      message: isResigned
        ? 'This National ID previously exited/resigned from SDP Kenya. Contact the Secretariat if you wish to apply for re-admission.'
        : 'This National ID is already an active member on the SDP Kenya statutory register. Please sign in to the Member Portal instead of re-registering.',
    });
  } catch (err) {
    console.error('Membership check error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
