import Link from 'next/link';
import { SDP_HEAD_OFFICE } from '@/lib/documentsData';

export const metadata = {
  title: 'Privacy Policy & Data Protection - SDP Kenya',
  description: 'Privacy Policy and Data Protection Statement for the Social Democratic Party of Kenya (SDP) under the Data Protection Act and Political Parties Act.',
};

export default function PrivacyPolicy() {
  return (
    <>
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Privacy <span className="highlight-magenta animated-accent">Policy</span></h1>
          <p>Data Protection Statement in compliance with the Data Protection Act and the Political Parties Act (Cap. 7D / Cap. 70).</p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container bg-surface" style={{ padding: '44px', borderRadius: '16px', maxWidth: '960px' }}>
          <h2>1. Introduction &amp; Data Controller</h2>
          <p className="mb-4">
            The <strong>Social Democratic Party of Kenya (SDP)</strong> ({SDP_HEAD_OFFICE.building}, {SDP_HEAD_OFFICE.street}, {SDP_HEAD_OFFICE.postalAddress}) is the Data Controller for personal information collected through our digital membership and party governance portals. We process personal data strictly in compliance with the <strong>Data Protection Act, 2019</strong> and the <strong>Political Parties Act (Cap. 7D / Cap. 70)</strong>.
          </p>

          <h2 className="mt-5">2. Information We Collect (Form PPM1)</h2>
          <p className="mb-4">
            To register you on the statutory membership register in accordance with Form PPM1 and party governance rules, we collect:
          </p>
          <ul className="action-points mb-4">
            <li><strong>Identity &amp; Name:</strong> Surname, Other Names, numeric National ID Number, Date of Birth (18+ verification), and Sex (Male / Female).</li>
            <li><strong>Contact Information:</strong> Mobile Phone Number and Email Address (used for OTP security verification and official correspondence).</li>
            <li><strong>Electoral Location or Diaspora Status:</strong> County, Constituency, and Electoral Ward (or Diaspora Country &amp; City of Residence).</li>
            <li><strong>Demographic &amp; Inclusion Particulars:</strong> Mandatory Ethnicity and Religion classifications, Disability Status (with NCPWD Registration Number where applicable), and Special Interest Group (SIG) affiliation.</li>
            <li><strong>Consent &amp; Audit Metadata:</strong> Timestamped consent declarations, verification channel, and OTP authorization audit logs.</li>
          </ul>

          <h2 className="mt-5">3. How We Use Your Information</h2>
          <p className="mb-4">Your personal data is strictly used for lawful political party administration:</p>
          <ul className="action-points mb-4">
            <li>Processing and verifying your SDP membership application and issuing your digital membership credential.</li>
            <li>Submitting statutory membership registers to the Office of the Registrar of Political Parties (ORPP) via the Integrated Political Parties Management System (IPPMS) as mandated by law.</li>
            <li>Enforcing single-party compliance, internal primary elections, and Special Interest Group (SIG) representation.</li>
            <li>Maintaining verifiable consent records and security audit trails.</li>
          </ul>

          <h2 className="mt-5">4. Data Minimization, Masking &amp; Access Controls</h2>
          <p className="mb-4">
            To protect member privacy against unauthorized viewing, sensitive identifiers (such as National ID numbers, phone numbers, email addresses, and NCPWD numbers) are <strong>masked on screen</strong> inside our administrative interfaces. Full unmasked registers are strictly restricted to authorized Super Admin custodians for lawful statutory bulk processing and ORPP filings, with every access logged.
          </p>

          <h2 className="mt-5">5. Your Legal Rights, Statutory Retention &amp; Formal Exit</h2>
          <p className="mb-4">
            Under the <strong>Data Protection Act</strong>, you have the right to:
          </p>
          <ul className="action-points mb-4">
            <li><strong>Right to Be Informed &amp; Access:</strong> Inspect the personal particulars and consent audit log held under your SDP membership record via the Member Portal.</li>
            <li><strong>Right to Rectification / Correction:</strong> Request or perform corrections to inaccurate contact, location, or demographic details using OTP-verified self-service or Secretariat verification.</li>
            <li><strong>Right to Request Restriction / Limitation of Processing:</strong> Request that SDP restrict or limit further active processing of your data where accuracy is contested or while a statutory review is pending.</li>
          </ul>
          <div
            style={{
              background: 'rgba(255,235,59,0.08)',
              border: '1px solid rgba(255,235,59,0.35)',
              borderRadius: '12px',
              padding: '18px 20px',
              marginBottom: '24px',
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: '#ffeb3b' }}>Important Statutory Retention &amp; Resignation Notice:</strong>{' '}
            Because political party membership registers, subscription records, and consent logs carry statutory, regulatory, and audit retention obligations under the <strong>Political Parties Act (Cap. 7D / Cap. 70)</strong>, administrators cannot arbitrarily or informally delete member records on request. If you no longer wish to remain a member of SDP Kenya, you must complete a <strong>formal resignation / exit</strong> using the{' '}
            <Link href="/membership" style={{ color: '#3bd8f7', textDecoration: 'underline' }}>
              OTP-Verified Member Self-Exit Tool
            </Link>{' '}
            in the Member Portal. Upon formal resignation, your status is updated to <em>Resigned</em>, active communications cease, and an auditable exit record is preserved for statutory compliance.
          </div>

          <h2 className="mt-5">6. Contact the Data Protection &amp; ICT Governance Team</h2>
          <p className="mb-4">
            To exercise any data protection right or raise a privacy concern, please contact our National Secretariat &amp; Data Protection Desk at{' '}
            <a href={`mailto:${SDP_HEAD_OFFICE.email}`} style={{ color: '#3bd8f7', textDecoration: 'underline' }}>
              {SDP_HEAD_OFFICE.email}
            </a>{' '}
            or via our <Link href="/contact#ict-support" style={{ color: '#ffeb3b', textDecoration: 'underline' }}>Contact &amp; ICT Support page</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
