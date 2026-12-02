"use client";

import { useState } from 'react';
import Link from 'next/link';
import { SDP_FAQS } from '@/lib/documentsData';

export default function FaqSection({
  title = 'Frequently Asked Questions (FAQ)',
  subtitle = 'Clear answers on SDP Kenya membership, party conflict checks, documents, data rights, and resignation.',
}: {
  title?: string;
  subtitle?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(SDP_FAQS[0]?.id || null);

  return (
    <section id="faq" className="content-padding">
      <div className="container bg-surface" style={{ padding: '40px', borderRadius: '18px' }}>
        <div className="text-center" style={{ marginBottom: '32px' }}>
          <span
            style={{
              background: 'rgba(59,216,247,0.15)',
              color: '#3bd8f7',
              padding: '4px 14px',
              borderRadius: '20px',
              fontSize: '0.82rem',
              fontWeight: 800,
              letterSpacing: '1px',
              textTransform: 'uppercase',
            }}
          >
            Prospective Member Guide
          </span>
          <h2 className="text-white" style={{ marginTop: '12px', marginBottom: '10px', fontSize: '2rem' }}>
            {title}
          </h2>
          <p className="lead" style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.88)' }}>
            {subtitle}
          </p>
        </div>

        <div style={{ maxWidth: '900px', margin: '0 auto', display: 'grid', gap: '12px' }}>
          {SDP_FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                style={{
                  background: isOpen ? 'rgba(196,0,98,0.16)' : 'rgba(0,0,0,0.35)',
                  border: isOpen ? '1px solid #ff0090' : '1px solid rgba(255,255,255,0.18)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '18px 20px',
                    background: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '1.02rem',
                  }}
                >
                  <span>
                    <span
                      style={{
                        background: 'rgba(255,235,59,0.15)',
                        color: '#ffeb3b',
                        fontSize: '0.72rem',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        marginRight: '10px',
                        fontWeight: 800,
                      }}
                    >
                      {faq.category}
                    </span>
                    {faq.question}
                  </span>
                  <span style={{ color: '#3bd8f7', fontSize: '1.3rem', flexShrink: 0 }}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                {isOpen && (
                  <div style={{ padding: '0 20px 18px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <p style={{ marginTop: '12px', fontSize: '0.95rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.92)' }}>
                      {faq.answer}
                    </p>
                    {faq.linkHref && (
                      <Link
                        href={faq.linkHref}
                        className="read-more-link"
                        style={{ marginTop: '8px', fontSize: '0.9rem' }}
                      >
                        {faq.linkLabel || 'Learn more'}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
