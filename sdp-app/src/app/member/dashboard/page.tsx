import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getMemberById } from '@/lib/db';
import { enrichMemberRecord } from '@/lib/memberMeta';
import MemberDashboardClient from './MemberDashboardClient';

export default async function MemberDashboard() {
  const cookieStore = cookies();
  const session = cookieStore.get('sdp_member_session');

  if (!session || !session.value) {
    redirect('/member/login');
  }

  const memberId = parseInt(session.value, 10);
  const memberData = await getMemberById(memberId);

  if (!memberData) {
    redirect('/member/login');
  }

  const enriched = enrichMemberRecord(memberData);
  delete enriched.password;

  return <MemberDashboardClient initialMember={enriched} />;
}
