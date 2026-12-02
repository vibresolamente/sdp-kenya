"use client";

import { useRouter } from 'next/navigation';
import MemberPortalView from '@/components/MemberPortalView';

export default function MemberDashboardClient({ initialMember }: { initialMember: any }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/member/logout', { method: 'POST' }).catch(() => {});
    router.push('/member/login');
    router.refresh();
  };

  return <MemberPortalView initialMember={initialMember} onLogout={handleLogout} />;
}
