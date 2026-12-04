"use client";

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import MemberPortalView from '@/components/MemberPortalView';

export default function MemberDashboardClient({ initialMember }: { initialMember: any }) {
  const router = useRouter();

  const isBirthday = useMemo(() => {
    if (!initialMember?.dob) return false;
    const dob = new Date(initialMember.dob);
    if (Number.isNaN(dob.getTime())) return false;
    const today = new Date();
    return dob.getMonth() === today.getMonth() && dob.getDate() === today.getDate();
  }, [initialMember?.dob]);

  const handleLogout = async () => {
    await fetch('/api/member/logout', { method: 'POST' }).catch(() => {});
    router.push('/member/login');
    router.refresh();
  };

  return (
    <>
      {isBirthday && (
        <div
          role="status"
          aria-live="polite"
          style={{
            margin: '16px auto 0',
            maxWidth: '1100px',
            padding: '18px 24px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #b80028, #e63946)',
            color: '#ffffff',
            border: '2px solid #ffeb3b',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          <strong style={{ fontSize: '1.1rem', color: '#ffeb3b', display: 'block', marginBottom: '4px' }}>
            🎂 Happy Birthday, {initialMember?.name || 'Member'}!
          </strong>
          <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5 }}>
            Warmest birthday wishes from the Social Democratic Party of Kenya (SDP). Thank you for standing with us for social justice, equality, and democratic progress!
          </p>
        </div>
      )}
      <MemberPortalView initialMember={initialMember} onLogout={handleLogout} />
    </>
  );
}
