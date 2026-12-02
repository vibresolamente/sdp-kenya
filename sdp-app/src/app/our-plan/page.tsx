import Link from 'next/link';
import FaqSection from '@/components/FaqSection';
import { MANIFESTO_PILLARS } from '@/lib/manifestoData';

export const metadata = {
  title: 'Our Plan - SDP Kenya',
  description: 'The Policy Manifesto & Strategic Roadmap of the Social Democratic Party of Kenya (SDP).',
};

export default function OurPlanPage() {
  return (
    <>
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Our <span className="highlight-magenta animated-accent">Plan</span></h1>
          <p>Strategic Roadmap aligned directly with the 5-Pillar SDP Kenya Manifesto.</p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container bg-surface" style={{ padding: '40px', borderRadius: '16px' }}>
          <h2 className="text-white text-center" style={{ marginBottom: '12px' }}>
            Time for Change Has Come – Our 5-Pillar Strategic Roadmap
          </h2>
          <p className="lead text-center" style={{ marginBottom: '35px' }}>
            Every pillar below links directly to its full legislative objectives and 5-year targets in the SDP Manifesto.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginBottom: '36px' }}>
            {MANIFESTO_PILLARS.map((p) => (
              <div
                key={p.id}
                className="bg-surface"
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  background: 'rgba(0, 0, 0, 0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <h3 style={{ color: '#ffeb3b', fontSize: '1.25rem', marginBottom: '10px' }}>
                    {p.number}. {p.title}
                  </h3>
                  <p style={{ fontSize: '0.94rem', color: 'rgba(255, 255, 255, 0.92)', lineHeight: '1.6', marginBottom: '12px' }}>
                    {p.summary}
                  </p>
                  <p style={{ fontSize: '0.84rem', color: '#3cd070', marginBottom: '12px' }}>
                    <strong>Key Target:</strong> {p.targets[0]}
                  </p>
                </div>
                <Link href={`/manifesto#${p.id}`} className="read-more-link" style={{ marginTop: 0 }}>
                  Explore Full Policy Details
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center" style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/manifesto" className="cta-button" style={{ fontSize: '1rem', padding: '12px 26px', background: '#0077aa' }}>
              📋 Read Full Actionable Manifesto
            </Link>
            <Link href="/join-us" className="cta-button" style={{ fontSize: '1rem', padding: '12px 26px' }}>
              ✍️ Join SDP &amp; Help Build This Plan
            </Link>
          </div>
        </div>
      </section>

      <FaqSection
        title="Plan & Membership Frequently Asked Questions"
        subtitle="Answers for prospective members exploring SDP Kenya's policies, Form PPM1 requirements, and governance."
      />
    </>
  );
}
