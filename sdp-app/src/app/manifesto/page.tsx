import Link from 'next/link';
import { MANIFESTO_PILLARS } from '@/lib/manifestoData';

export const metadata = {
  title: 'SDP Manifesto - CHANGE MAGEUZI',
  description: 'Comprehensive Actionable Policy Manifesto of the Social Democratic Party of Kenya (SDP).',
};

export default function Manifesto() {
  return (
    <>
      <section className="hero-section" style={{ minHeight: '34vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>The SDP <span className="animated-accent">Manifesto</span></h1>
          <p>Deep, Actionable Policy Blueprint for CHANGE – MAGEUZI. Aligned 100% with Our Strategic Plan.</p>
        </div>
      </section>

      <section id="manifesto" className="content-padding">
        <div className="container">
          <div className="manifesto-details bg-surface" style={{ borderRadius: '16px', padding: '40px' }}>
            <div className="text-center" style={{ marginBottom: '36px' }}>
              <h2 style={{ border: 'none', paddingLeft: 0, marginTop: 0, fontSize: '2rem', color: '#ffeb3b' }}>
                Five Pillars of National Transformation
              </h2>
              <p className="lead" style={{ color: 'rgba(255,255,255,0.9)' }}>
                The Social Democratic Party of Kenya (SDP) is committed to measurable, people-centered policy—not empty slogans.
              </p>
            </div>

            {MANIFESTO_PILLARS.map((pillar) => (
              <div key={pillar.id} id={pillar.id} className="pillar-detail-block">
                <h2>
                  {pillar.number}. {pillar.title}
                </h2>
                <p style={{ fontSize: '1.02rem', color: 'rgba(255,255,255,0.92)', marginBottom: '16px' }}>
                  {pillar.summary}
                </p>

                <h3 style={{ color: '#3bd8f7', fontSize: '1.05rem', marginBottom: '8px' }}>
                  Legislative &amp; Policy Action Points:
                </h3>
                <ul className="action-points" style={{ marginTop: '8px', marginBottom: '16px' }}>
                  {pillar.objectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>

                <div
                  style={{
                    background: 'rgba(60, 208, 112, 0.1)',
                    borderLeft: '4px solid #3cd070',
                    padding: '12px 16px',
                    borderRadius: '8px',
                  }}
                >
                  <strong style={{ color: '#3cd070', fontSize: '0.9rem', display: 'block', marginBottom: '4px' }}>
                    🎯 Measurable 5-Year Targets:
                  </strong>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)' }}>
                    {pillar.targets.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}

            <div style={{ marginTop: '32px', display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/our-plan" className="cta-button" style={{ background: '#0077aa' }}>
                🧭 View Our Plan &amp; FAQs
              </Link>
              <Link href="/documents" className="cta-button" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.3)' }}>
                📄 Download Party Documents
              </Link>
              <Link href="/join-us" className="cta-button">
                ✍️ Join SDP Today
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
