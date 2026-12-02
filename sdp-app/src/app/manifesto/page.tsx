import Link from 'next/link';

export const metadata = {
  title: 'SDP Manifesto - CHANGE MAGEUZI',
  description: 'Actionable Policy Manifesto of the Social Democratic Party of Kenya (SDP).',
};

export default function Manifesto() {
  return (
    <>
      <section className="hero-section" style={{ minHeight: '32vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>The SDP <span className="animated-accent">Manifesto</span></h1>
          <p>Actionable Policy for CHANGE – MAGEUZI. Committed to policy, not empty promises.</p>
        </div>
      </section>

      <section id="manifesto" className="content-padding">
        <div className="container">
          <div className="manifesto-details bg-surface" style={{ borderRadius: '14px' }}>

            {/* Pillar 1 */}
            <div className="pillar-detail-block">
              <h2>1. Economic Justice &amp; Opportunity</h2>
              <p>Restructure the economy to ensure fair wages and sustainable growth for all Kenyans.</p>
              <h3 className="mt-5">Key Action Points:</h3>
              <ul className="action-points">
                <li><strong>Investment in Decentralization:</strong> Redirecting national funds directly to County-level development projects and local enterprise hubs.</li>
                <li><strong>SME Tax Relief:</strong> Introducing a tiered tax incentive program for Small and Medium Enterprises (SMEs) and youth-led businesses.</li>
                <li><strong>Fair Wage Reform:</strong> Establishing a national minimum wage benchmark tied to the actual cost of living.</li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="pillar-detail-block">
              <h2>2. Accountable Governance</h2>
              <p>Zero tolerance for corruption. We will strengthen independent institutions and enforce fiscal transparency.</p>
              <h3 className="mt-5">Key Action Points:</h3>
              <ul className="action-points">
                <li><strong>Independent Anti-Graft Enforcement:</strong> Ensuring the Ethics and Anti-Corruption Commission (EACC) and Auditor-General operate with full independence.</li>
                <li><strong>Asset Declaration Transparency:</strong> Enforcing public declaration of assets and conflict-of-interest audits for senior public servants.</li>
                <li><strong>Citizen Oversight:</strong> Establishing open digital platforms for real-time tracking of county and national expenditure.</li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="pillar-detail-block">
              <h2>3. Universal Quality Healthcare</h2>
              <p>Guarantee equitable access to comprehensive, high-quality medical services for every citizen.</p>
              <h3 className="mt-5">Key Action Points:</h3>
              <ul className="action-points">
                <li><strong>County Health Infrastructure Boost:</strong> Allocating ring-fenced budget percentages solely for county clinic and referral hospital upgrades.</li>
                <li><strong>Medicine Procurement Reform:</strong> Transparent centralized procurement to reduce costs and eliminate essential medicine stock-outs.</li>
              </ul>
            </div>

            {/* Pillar 4 */}
            <div className="pillar-detail-block">
              <h2>4. Future-Ready Education &amp; Skills</h2>
              <p>Investing heavily in curriculum reform and digital literacy to equip youth for the modern economy.</p>
              <h3 className="mt-5">Key Action Points:</h3>
              <ul className="action-points">
                <li><strong>Digital Literacy Mandate:</strong> Integrating coding, ICT, and vocational digital skills into primary and secondary schools.</li>
                <li><strong>TVET Subsidies:</strong> Expanding state subsidies and modern equipment grants for Technical and Vocational Education and Training (TVET) centers.</li>
              </ul>
            </div>

            {/* Pillar 5 */}
            <div className="pillar-detail-block" style={{ borderBottom: 'none', marginBottom: 0 }}>
              <h2>5. Sustainable Development &amp; Climate Action</h2>
              <p>Championing environmental stewardship and securing a healthy planet for future generations.</p>
              <h3 className="mt-5">Key Action Points:</h3>
              <ul className="action-points">
                <li><strong>Green Energy Transition:</strong> Fast-tracking community solar, geothermal, and clean cooking initiatives.</li>
                <li><strong>Water &amp; Food Security Plan:</strong> Implementing county rainwater harvesting, irrigation schemes, and farmer input subsidies.</li>
              </ul>
            </div>

            <div style={{ marginTop: '28px', display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/our-plan" className="cta-button" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.3)' }}>
                ← Back to Our Plan &amp; FAQs
              </Link>
              <Link href="/documents#manifesto" className="cta-button" style={{ background: '#0077aa' }}>
                📄 View SDP Documents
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
