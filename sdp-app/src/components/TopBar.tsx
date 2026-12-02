// src/components/TopBar.tsx
import Link from 'next/link';
import Image from 'next/image';

export default function TopBar() {
  return (
    <div className="top-bar glass" style={{ padding: '0.5rem 1rem' }}>
      <div className="flex items-center gap-4">
        <Image src="/images/sdp-logo.png" alt="SDP Logo" width={40} height={40} />
        <span className="font-bold" style={{ color: 'var(--color-text-light)' }}>SDP KENYA</span>
      </div>
      <div className="flex items-center gap-4">
        <a href="tel:+254725382047" style={{ color: 'var(--color-text-light)' }}>☎ 0725 382 047</a>
        <a href="mailto:sdpkenya@gmail.com" style={{ color: 'var(--color-text-light)' }}>✉ sdpkenya@gmail.com</a>
        <Link href="/search" style={{ color: 'var(--color-text-light)' }}>🔍 Search</Link>
        <Link href="/member/login" className="join-btn" style={{ background: 'var(--color-primary-light-pink)', color: 'var(--color-primary-pink)', padding: '0.3rem 0.6rem', borderRadius: '4px' }}>
          Member Login
        </Link>
      </div>
    </div>
  );
}
