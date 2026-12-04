"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SDP_CORE_DOCUMENTS, SDP_HEAD_OFFICE } from '@/lib/documentsData';

const THREE_DOCS = SDP_CORE_DOCUMENTS.slice(0, 3);

export default function DocumentsPage() {
  const [expandedDocId, setExpandedDocId] = useState<string | null>('constitution');
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/media', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { media: [] }))
      .then((d) => {
        setUploadedDocs((d.media || []).filter((m: any) => m.media_type === 'document'));
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Official <span className="highlight-magenta animated-accent">SDP Documents</span></h1>
          <p>
            Official governance and policy instruments owned by the Social Democratic Party of Kenya (SDP), aligned with the Political Parties Act (Cap. 7D / Cap. 70) and the Data Protection Act.
          </p>
        </div>
      </section>

      <section className="documents-section content-padding">
        <div className="container bg-surface" style={{ padding: '40px', borderRadius: '16px' }}>
          <h2 className="text-white text-center" style={{ marginBottom: '12px' }}>
            Core SDP Party Documents (3 Official Instruments)
          </h2>
          <p className="lead text-center" style={{ marginBottom: '32px' }}>
            All documents below belong to the <strong>Social Democratic Party of Kenya (SDP)</strong> and are available for immediate real-time download.
          </p>

          <div className="grid grid-cols-1 gap-6" style={{ marginBottom: '40px' }}>
            {THREE_DOCS.map((doc) => {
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
                  <div>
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
                    <h3 style={{ color: '#ffeb3b', fontSize: '1.3rem', marginBottom: '6px' }}>
                      {doc.title.replace(' (Abridged Public Edition)', '').replace(' (Abridged Summary)', '').replace(' (Abridged Public Summary)', '')}
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: '#3bd8f7', fontWeight: 600, marginBottom: '10px' }}>
                      {doc.edition} · {doc.complianceNote}
                    </p>
                    <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.92)', lineHeight: '1.65', marginBottom: '14px' }}>
                      {doc.summary}
                    </p>
                  </div>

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
                        📖 Key Highlights
                      </h4>
                      <ul className="action-points" style={{ marginTop: 0, marginBottom: '14px', paddingLeft: '16px' }}>
                        {doc.abridgedHighlights.map((h, i) => (
                          <li key={i} style={{ fontSize: '0.9rem', marginBottom: '8px' }}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    {doc.id === 'constitution' ? (
                      <a
                        href="/contact"
                        className="cta-button"
                        style={{ padding: '10px 20px', fontSize: '0.9rem', background: '#7c2d12', border: '1px solid #fdba74' }}
                        title="Full constitution is confidential and requires admin authorization"
                      >
                        🔒 Confidential — Request Admin Authorization
                      </a>
                    ) : (
                      <a
                        href={`/api/documents/download?id=${encodeURIComponent(doc.id)}`}
                        download
                        className="cta-button"
                        style={{ padding: '10px 20px', fontSize: '0.9rem' }}
                      >
                        📥 Download Official Document
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                      className="cta-button"
                      style={{ padding: '10px 18px', fontSize: '0.88rem', background: '#0077aa' }}
                    >
                      {isExpanded ? '▲ Hide Highlights' : '📖 View Key Highlights'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {uploadedDocs.length > 0 && (
            <div style={{ marginBottom: '36px' }}>
              <h3 style={{ color: '#3bd8f7', marginBottom: '14px' }}>📂 Additional Secretariat Uploaded Documents</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {uploadedDocs.map((doc) => (
                  <div key={doc.id} className="bg-surface" style={{ padding: '20px', borderRadius: '12px', border: '1px solid rgba(59,216,247,0.3)' }}>
                    <h4 style={{ color: '#ffeb3b', marginBottom: '6px' }}>{doc.title}</h4>
                    {doc.description && <p style={{ fontSize: '0.88rem', marginBottom: '12px', color: 'rgba(255,255,255,0.88)' }}>{doc.description}</p>}
                    <a href={doc.image_url} target="_blank" rel="noopener noreferrer" download className="cta-button" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                      📥 Download Document
                    </a>
                  </div>
                ))}
              </div>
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
              <Link href="/manifesto" className="cta-button" style={{ background: '#0077aa' }}>
                📋 Read Expanded Manifesto
              </Link>
              <Link href="/contact" className="cta-button">
                📍 Contact SDP Secretariat &amp; ICT
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
