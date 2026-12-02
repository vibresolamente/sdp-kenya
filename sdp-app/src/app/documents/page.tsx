"use client";

import { useState } from 'react';
import Link from 'next/link';
import { SDP_CORE_DOCUMENTS, SDP_HEAD_OFFICE, SdpDocumentAbridged } from '@/lib/documentsData';

export default function DocumentsPage() {
  const [expandedDocId, setExpandedDocId] = useState<string | null>('constitution');
  const [requestDoc, setRequestDoc] = useState<SdpDocumentAbridged | null>(null);

  // Request Access form state
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqMemberId, setReqMemberId] = useState('');
  const [reqPurpose, setReqPurpose] = useState('');
  const [reqLoading, setReqLoading] = useState(false);
  const [reqFeedback, setReqFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleDownloadAbridgedSummary = (doc: SdpDocumentAbridged) => {
    const content = [
      `SOCIAL DEMOCRATIC PARTY OF KENYA (SDP) — ABRIDGED PUBLIC EDITION`,
      `Document: ${doc.title}`,
      `Owner: ${doc.owner}`,
      `Edition: ${doc.edition}`,
      `Legal Alignment: ${doc.complianceNote}`,
      `Head Office: ${SDP_HEAD_OFFICE.building}, ${SDP_HEAD_OFFICE.street}, ${SDP_HEAD_OFFICE.postalAddress}`,
      `------------------------------------------------------------`,
      `SUMMARY:`,
      doc.summary,
      ``,
      `KEY HIGHLIGHTS:`,
      ...doc.abridgedHighlights.map((h, i) => `  ${i + 1}. ${h}`),
      ``,
      `ABRIDGED EXCERPT:`,
      doc.abridgedExcerpt,
      ``,
      `FULL ACCESS POLICY:`,
      doc.fullAccessPolicy,
      `To request the full version, submit an access request at /documents.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SDP_${doc.id}_Abridged_Summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestDoc) return;
    setReqLoading(true);
    setReqFeedback(null);

    try {
      const res = await fetch('/api/documents/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requester_name: reqName,
          requester_email: reqEmail,
          requester_phone: reqPhone,
          member_id_number: reqMemberId,
          document_id: requestDoc.id,
          document_title: requestDoc.title,
          purpose: reqPurpose,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReqFeedback({ ok: true, msg: data.message });
        setReqName('');
        setReqEmail('');
        setReqPhone('');
        setReqMemberId('');
        setReqPurpose('');
      } else {
        setReqFeedback({ ok: false, msg: data.error || 'Failed to submit request.' });
      }
    } catch {
      setReqFeedback({ ok: false, msg: 'Network error. Please try again.' });
    } finally {
      setReqLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    backgroundColor: '#ffffff',
    color: '#000000',
    fontSize: '0.95rem',
    marginBottom: '12px',
  };

  return (
    <>
      {/* HERO */}
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Official <span className="highlight-magenta animated-accent">SDP Documents</span></h1>
          <p>
            Official governance and policy instruments owned by the Social Democratic Party of Kenya (SDP), aligned with the Political Parties Act (Cap. 7D / Cap. 70) and the Data Protection Act.
          </p>
        </div>
      </section>

      {/* CORE DOCUMENTS LIST */}
      <section className="documents-section content-padding">
        <div className="container bg-surface" style={{ padding: '40px', borderRadius: '16px' }}>
          <h2 className="text-white text-center" style={{ marginBottom: '12px' }}>
            SDP Party Governance &amp; Policy Library (Abridged Public Editions)
          </h2>
          <p className="lead text-center" style={{ marginBottom: '20px' }}>
            All documents listed below are the intellectual property and official instruments of the{' '}
            <strong>Social Democratic Party of Kenya (SDP)</strong>.
          </p>

          {/* IP Protection Notice */}
          <div
            style={{
              background: 'rgba(59,216,247,0.1)',
              border: '1px solid rgba(59,216,247,0.35)',
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '32px',
              fontSize: '0.92rem',
              color: 'rgba(255,255,255,0.92)',
              lineHeight: 1.65,
            }}
          >
            <strong style={{ color: '#3bd8f7' }}>🛡️ Intellectual Property &amp; Controlled Distribution Notice:</strong>{' '}
            To protect party governance texts from unauthorized duplication or alteration by external entities, SDP publishes{' '}
            <strong>abridged public reading summaries</strong> below. Full drafts of the Constitution, Elections &amp; Nomination Rules, and Ideology Statement are issued strictly to verified SDP members or approved applicants via our{' '}
            <strong>Request Full Access</strong> workflow.
          </div>

          <div className="grid grid-cols-1 gap-6" style={{ marginBottom: '40px' }}>
            {SDP_CORE_DOCUMENTS.map((doc) => {
              const isExpanded = expandedDocId === doc.id;
              return (
                <div
                  key={doc.id}
                  id={doc.id}
                  className="bg-surface"
                  style={{
                    padding: '26px',
                    borderRadius: '14px',
                    border: isExpanded ? '1.5px solid #ff0090' : '1px solid rgba(255, 255, 255, 0.25)',
                    background: 'rgba(0, 0, 0, 0.4)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '250px' }}>
                      <span
                        style={{
                          background: '#c40062',
                          color: '#fff',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          display: 'inline-block',
                          marginBottom: '8px',
                        }}
                      >
                        Document {doc.number} · Owner: {doc.owner}
                      </span>
                      <h3 style={{ color: '#ffeb3b', fontSize: '1.3rem', marginBottom: '6px' }}>{doc.title}</h3>
                      <p style={{ fontSize: '0.82rem', color: '#3bd8f7', fontWeight: 600, marginBottom: '10px' }}>
                        {doc.edition} · {doc.complianceNote}
                      </p>
                      <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.92)', lineHeight: '1.65', marginBottom: '14px' }}>
                        {doc.summary}
                      </p>
                    </div>
                  </div>

                  {/* Abridged Preview Toggle */}
                  {isExpanded && (
                    <div
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        borderRadius: '10px',
                        padding: '18px',
                        marginBottom: '16px',
                        border: '1px solid rgba(255,255,255,0.14)',
                      }}
                    >
                      <h4 style={{ color: '#3cd070', fontSize: '0.95rem', marginBottom: '10px' }}>
                        📖 Abridged Public Highlights
                      </h4>
                      <ul className="action-points" style={{ marginTop: 0, marginBottom: '14px', paddingLeft: '16px' }}>
                        {doc.abridgedHighlights.map((h, i) => (
                          <li key={i} style={{ fontSize: '0.9rem', marginBottom: '8px' }}>{h}</li>
                        ))}
                      </ul>
                      <div style={{ background: 'rgba(0,0,0,0.45)', padding: '14px', borderRadius: '8px', borderLeft: '3px solid #ffeb3b', fontSize: '0.88rem', lineHeight: 1.65, color: 'rgba(255,255,255,0.9)' }}>
                        <strong style={{ color: '#ffeb3b', display: 'block', marginBottom: '4px' }}>Abridged Excerpt:</strong>
                        {doc.abridgedExcerpt}
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.75)', marginTop: '10px', marginBottom: 0 }}>
                        ℹ️ {doc.fullAccessPolicy}
                      </p>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                      className="cta-button"
                      style={{ padding: '10px 18px', fontSize: '0.88rem', background: '#0077aa' }}
                    >
                      {isExpanded ? '▲ Hide Abridged Preview' : '📖 Read Abridged Summary'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadAbridgedSummary(doc)}
                      className="cta-button"
                      style={{ padding: '10px 18px', fontSize: '0.88rem', background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.3)' }}
                    >
                      📄 Download Abridged Summary (.TXT)
                    </button>

                    {doc.id === 'manifesto' && (
                      <Link
                        href="/manifesto"
                        className="cta-button"
                        style={{ padding: '10px 18px', fontSize: '0.88rem', background: '#3cd070', color: '#000' }}
                      >
                        📋 Read Full Web Manifesto
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setRequestDoc(doc);
                        setReqFeedback(null);
                      }}
                      className="cta-button"
                      style={{ padding: '10px 18px', fontSize: '0.88rem' }}
                    >
                      🔐 Request Full Document Access
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FULL ACCESS REQUEST MODAL / DRAWER */}
          {requestDoc && (
            <div
              id="request-access-form"
              style={{
                background: 'rgba(18, 4, 14, 0.96)',
                border: '2px solid #ff0090',
                borderRadius: '16px',
                padding: '28px',
                marginBottom: '36px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '12px' }}>
                <h3 style={{ color: '#ffeb3b', margin: 0 }}>
                  🔐 Request Full Document: {requestDoc.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setRequestDoc(null)}
                  style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontWeight: 700 }}
                >
                  ✕ Close
                </button>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', marginBottom: '18px' }}>
                Requests are reviewed by the SDP National Secretariat (Super Admin) to safeguard party intellectual property while fulfilling legitimate member, researcher, and regulatory requests.
              </p>

              <form onSubmit={handleSubmitRequest}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Full Legal Name *"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                  <input
                    type="email"
                    placeholder="Your Official Email Address *"
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    required
                    style={inputStyle}
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number (e.g. 0712345678)"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    placeholder="SDP Member National ID (if registered member)"
                    value={reqMemberId}
                    onChange={(e) => setReqMemberId(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    style={inputStyle}
                  />
                </div>
                <textarea
                  placeholder="Reason / Purpose for Requesting Full Document *"
                  value={reqPurpose}
                  onChange={(e) => setReqPurpose(e.target.value)}
                  rows={3}
                  required
                  style={inputStyle}
                />

                {reqFeedback && (
                  <p style={{ color: reqFeedback.ok ? '#3cd070' : '#ffeb3b', fontWeight: 700, marginBottom: '12px' }}>
                    {reqFeedback.ok ? '✅ ' : '⚠️ '}
                    {reqFeedback.msg}
                  </p>
                )}

                <button type="submit" disabled={reqLoading} className="cta-button" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
                  {reqLoading ? '⏳ Submitting Request...' : '📨 Submit Full Document Request'}
                </button>
              </form>
            </div>
          )}

          {/* OFFICIAL RECORD DETAILS */}
          <div className="official-record" style={{ background: 'rgba(0, 0, 0, 0.45)', padding: '28px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.25)' }}>
            <h3 style={{ color: '#ffffff', marginBottom: '16px', fontSize: '1.3rem' }}>📜 SDP Official Statutory Filing &amp; Custody Record</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.95)' }}>
              <p><strong>Document Owner:</strong> Social Democratic Party of Kenya (SDP)</p>
              <p><strong>Regulatory Filing Ref:</strong> <span className="animated-accent">{SDP_HEAD_OFFICE.orppRef}</span></p>
              <p><strong>Submission Date:</strong> {SDP_HEAD_OFFICE.filingDate}</p>
              <p><strong>Correspondent:</strong> Mr. Nyumbah Nyanjong&apos; Duncan (Founder &amp; President)</p>
              <p><strong>Head Office:</strong> {SDP_HEAD_OFFICE.building}, {SDP_HEAD_OFFICE.street}, {SDP_HEAD_OFFICE.town}</p>
              <p><strong>Postal &amp; Contact:</strong> {SDP_HEAD_OFFICE.postalAddress} · {SDP_HEAD_OFFICE.email}</p>
            </div>
            <div className="mt-5" style={{ textAlign: 'center', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="https://orpp.or.ke/" target="_blank" rel="noopener noreferrer" className="cta-button" style={{ background: '#ffffff', color: '#d8006f', fontWeight: 'bold' }}>
                🏛️ Verify Statutory Guidelines on ORPP (orpp.or.ke)
              </a>
              <Link href="/contact" className="cta-button" style={{ background: '#0077aa' }}>
                📍 Contact SDP Secretariat &amp; ICT
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
