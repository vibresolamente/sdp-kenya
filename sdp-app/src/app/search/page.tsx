"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { SITE_SEARCH_INDEX, SearchableItem } from '@/lib/documentsData';

const CATEGORIES: Array<'All' | SearchableItem['category']> = [
  'All',
  'Documents',
  'Policies & Manifesto',
  'FAQs',
  'Membership & Registration',
  'Leadership',
  'Contact & Offices',
  'Privacy & Governance',
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SearchableItem['category']>('All');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SITE_SEARCH_INDEX.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${item.title} ${item.category} ${item.description} ${item.keywords.join(' ')}`.toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [query, selectedCategory]);

  return (
    <>
      <section className="hero-section" style={{ minHeight: '30vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>
            Search <span className="highlight-magenta animated-accent">SDP Kenya</span>
          </h1>
          <p>
            Instantly find SDP party documents, abridged constitutional excerpts, manifesto policies, FAQs, registration rules, and office contacts.
          </p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div className="bg-surface" style={{ padding: '32px', borderRadius: '18px' }}>
            <label htmlFor="site-search-input" style={{ display: 'block', fontWeight: 700, marginBottom: '10px', color: '#ffeb3b' }}>
              🔍 Search Documents, Manifesto, FAQs &amp; Services
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setQuery((prev) => prev.trim());
              }}
              style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}
            >
              <input
                id="site-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type keywords e.g. Constitution, Manifesto, Kakamega, Diaspora, OTP, Resignation, SIG..."
                style={{
                  flex: 1,
                  minWidth: '240px',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  border: '2px solid #cbd5e0',
                  fontSize: '1rem',
                  color: '#000',
                  background: '#fff',
                }}
              />
              <button
                type="submit"
                className="cta-button"
                style={{ padding: '12px 22px', fontSize: '0.95rem', background: '#0077aa' }}
              >
                🔍 Search
              </button>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="cta-button"
                  style={{ padding: '12px 20px', fontSize: '0.9rem' }}
                >
                  Clear
                </button>
              )}
            </form>

            {/* Category filter chips */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      border: active ? '1px solid #ff0090' : '1px solid rgba(255,255,255,0.25)',
                      background: active ? '#c40062' : 'rgba(0,0,0,0.35)',
                      color: '#ffffff',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.78)', marginBottom: '18px' }}>
              Showing <strong>{results.length}</strong> result{results.length === 1 ? '' : 's'}
              {query ? ` for "${query}"` : ''}.
            </p>

            {results.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', background: 'rgba(0,0,0,0.35)', borderRadius: '12px' }}>
                <p style={{ color: '#ffeb3b', fontWeight: 700, marginBottom: '8px' }}>No matching records found.</p>
                <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
                  Try broader keywords like <em>Constitution</em>, <em>Manifesto</em>, <em>Join</em>, <em>Resign</em>, or <em>Kakamega</em>.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '14px' }}>
                {results.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    style={{
                      display: 'block',
                      background: 'rgba(0,0,0,0.38)',
                      border: '1px solid rgba(255,255,255,0.18)',
                      borderRadius: '12px',
                      padding: '18px 20px',
                      textDecoration: 'none',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <h2 style={{ fontSize: '1.1rem', color: '#ffeb3b', margin: 0 }}>{item.title}</h2>
                      <span
                        style={{
                          background: 'rgba(59,216,247,0.15)',
                          color: '#3bd8f7',
                          padding: '2px 10px',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.88)', margin: '0 0 8px', lineHeight: 1.6 }}>
                      {item.description}
                    </p>
                    <span style={{ fontSize: '0.82rem', color: '#ff69b4', fontWeight: 700 }}>
                      Open {item.href} →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
