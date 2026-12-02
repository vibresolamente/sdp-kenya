"use client";

import { useState } from 'react';
import Link from 'next/link';
import MemberPortalView from '@/components/MemberPortalView';

export default function MembershipPage() {
  const [view, setView] = useState<'login' | 'portal'>('login');
  const [member, setMember] = useState<any>(null);

  const [idNumber, setIdNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [loading, setLoading] = useState(false);

  // Real membership status lookup
  const [searchId, setSearchId] = useState('');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [lookupErr, setLookupErr] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr('');
    setLoading(true);

    try {
      const res = await fetch('/api/member/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_number: idNumber, password }),
      });
      const data = await res.json();

      if (res.ok) {
        setMember(data.member);
        setView('portal');
      } else {
        setLoginErr(data.error || 'Login failed. Please verify your credentials and try again.');
      }
    } catch {
      setLoginErr('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    fetch('/api/member/logout', { method: 'POST' }).catch(() => {});
    setMember(null);
    setView('login');
    setIdNumber('');
    setPassword('');
    setLoginErr('');
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupErr('');
    setLookupResult(null);

    const cleanId = searchId.replace(/\D/g, '');
    if (!/^\d{6,10}$/.test(cleanId)) {
      setLookupErr('Please enter a valid numeric National ID (6–10 digits).');
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(`/api/membership/check?id_number=${encodeURIComponent(cleanId)}`);
      const data = await res.json();
      if (res.ok) {
        setLookupResult(data);
      } else {
        setLookupErr(data.error || 'Verification failed.');
      }
    } catch {
      setLookupErr('Network error verifying register.');
    } finally {
      setLookupLoading(false);
    }
  };

  const categories = [
    { clause: '6.2', name: 'Ordinary Membership', entrance: 'Ksh 20', subscription: 'Ksh 10 / month', credential: 'Membership Card' },
    { clause: '6.3', name: 'Bronze Membership', entrance: 'Ksh 20,000', subscription: 'Ksh 10,000 / year', credential: 'Certificate' },
    { clause: '6.4', name: 'Silver Membership', entrance: 'Ksh 50,000', subscription: 'Ksh 25,000 / year', credential: 'Certificate' },
    { clause: '6.5', name: 'Gold Membership', entrance: 'Ksh 100,000', subscription: 'Ksh 50,000 / year', credential: 'Certificate' },
    { clause: '6.6', name: 'Platinum Membership', entrance: 'Ksh 200,000', subscription: 'Ksh 100,000 / year', credential: 'Certificate' },
    { clause: '6.7', name: 'Founding Membership', entrance: 'Prescribed Fees + Assets', subscription: 'Statutory Contribution', credential: 'Founder Credential' },
    { clause: '6.8', name: 'Honorary Membership', entrance: 'NEC Recommendation', subscription: 'Honorary Status', credential: 'Honorary Certificate' },
    { clause: '6.9', name: 'Affiliate Membership', entrance: 'Ksh 300,000', subscription: 'Ksh 150,000 / year', credential: 'Affiliate Certificate' },
  ];

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '13px 16px',
    borderRadius: '10px',
    border: '1.5px solid #cbd5e0',
    fontSize: '0.95rem',
    color: '#000000',
    backgroundColor: '#ffffff',
    marginBottom: '14px',
    outline: 'none',
    fontWeight: 500,
  };

  if (view === 'portal' && member) {
    return <MemberPortalView initialMember={member} onLogout={handleLogout} />;
  }

  return (
    <>
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Member <span className="highlight-magenta animated-accent">Portal</span></h1>
          <p>Statutory Member Register, OTP Self-Service (Profile Edits &amp; Resignation), and Article 6 Categories.</p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', marginBottom: '48px' }}>

            {/* LOGIN PANEL */}
            <div style={{ background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(196,0,98,0.4)', borderRadius: '18px', padding: '40px 32px' }}>
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔐</div>
                <h2 style={{ color: '#ffffff', fontSize: '1.6rem', marginBottom: '6px' }}>Member Login</h2>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
                  Sign in with your National ID number or Email to view your card, edit details via OTP, or formally resign.
                </p>
              </div>

              <form onSubmit={handleLogin} autoComplete="off">
                <label style={{ display: 'block', color: '#ffffff', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  National ID Number or Email
                </label>
                <input
                  type="text"
                  name="member_portal_id"
                  autoComplete="off"
                  placeholder="Enter your National ID or Email"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  required
                  style={inputStyle}
                />

                <label style={{ display: 'block', color: '#ffffff', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Password
                </label>
                <div style={{ position: 'relative', width: '100%', marginBottom: '16px' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="member_portal_secret"
                    autoComplete="new-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ ...inputStyle, paddingRight: '48px', marginBottom: 0 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1.2rem',
                      color: '#4a5568',
                    }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? '👁️' : '🔒'}
                  </button>
                </div>

                {loginErr && (
                  <div style={{ background: 'rgba(255,235,59,0.15)', border: '1px solid rgba(255,235,59,0.4)', borderRadius: '8px', padding: '12px', marginBottom: '16px' }}>
                    <p style={{ color: '#ffeb3b', fontWeight: 600, fontSize: '0.88rem', margin: 0 }}>⚠️ {loginErr}</p>
                  </div>
                )}

                <button
                  type="submit"
                  className="cta-button"
                  disabled={loading}
                  style={{ width: '100%', padding: '14px', fontSize: '1rem', opacity: loading ? 0.7 : 1, marginBottom: '12px' }}
                >
                  {loading ? '⏳ Signing In...' : '🔐 Sign In to Member Portal'}
                </button>

                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <Link href="/member/reset-password" style={{ fontSize: '0.85rem', color: '#3bd8f7', textDecoration: 'underline' }}>
                    Forgot Password? Reset via OTP
                  </Link>
                </div>

                <div style={{ textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '18px' }}>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.88rem', marginBottom: '10px' }}>
                    Not yet a member?
                  </p>
                  <Link href="/join-us" className="cta-button" style={{ display: 'inline-block', fontSize: '0.9rem', padding: '10px 22px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.25)' }}>
                    ✍️ Register Now (Form PPM1)
                  </Link>
                </div>
              </form>
            </div>

            {/* REAL SDP & ORPP VERIFICATION TOOL */}
            <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(59,216,247,0.3)', borderRadius: '18px', padding: '40px 32px' }}>
              <h3 style={{ color: '#3bd8f7', fontSize: '1.4rem', marginBottom: '10px' }}>🏛️ SDP Register &amp; Conflict Check</h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', marginBottom: '18px', lineHeight: '1.6' }}>
                Verify whether a National ID (digits only) is currently active or resigned in the SDP statutory member register before submitting a new registration.
              </p>
              <form onSubmit={handleLookup} style={{ marginBottom: '16px' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter Numeric National ID No."
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  required
                  style={inputStyle}
                />
                <button type="submit" disabled={lookupLoading} className="cta-button" style={{ width: '100%', padding: '13px', fontSize: '0.95rem' }}>
                  {lookupLoading ? '⏳ Checking Register...' : '🔍 Verify Member Status'}
                </button>
              </form>

              {lookupErr && (
                <p style={{ color: '#ffeb3b', fontWeight: 700, fontSize: '0.88rem', marginBottom: '12px' }}>⚠️ {lookupErr}</p>
              )}

              {lookupResult && (
                <div style={{ background: 'rgba(0,0,0,0.45)', padding: '18px', borderRadius: '12px', border: `1px solid ${lookupResult.registeredInSdp ? '#c40062' : '#3cd070'}`, fontSize: '0.88rem' }}>
                  <p style={{ color: lookupResult.registeredInSdp ? '#ffeb3b' : '#3cd070', fontWeight: 800, marginBottom: '8px' }}>
                    {lookupResult.status}
                  </p>
                  <p style={{ color: '#fff', marginBottom: '4px' }}><strong>National ID:</strong> {lookupResult.idNumber}</p>
                  {lookupResult.registrationRef && (
                    <p style={{ color: '#fff', marginBottom: '4px' }}><strong>SDP Ref:</strong> {lookupResult.registrationRef}</p>
                  )}
                  <p style={{ color: 'rgba(255,255,255,0.88)', margin: '8px 0 0', lineHeight: 1.5 }}>{lookupResult.message}</p>
                </div>
              )}

              <div style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px', padding: '20px', marginTop: '24px' }}>
                <h4 style={{ color: '#ffeb3b', marginBottom: '8px' }}>ORPP Dual-Party Check</h4>
                <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', marginBottom: '14px', lineHeight: '1.6' }}>
                  To confirm across all Kenyan political parties under the Political Parties Act (Cap. 7D / Cap. 70), dial <strong>*509#</strong> or visit ORPP.
                </p>
                <a
                  href="https://orpp.or.ke/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-button"
                  style={{ display: 'block', textAlign: 'center', background: '#ffffff', color: '#d8006f', fontWeight: 'bold', padding: '10px' }}
                >
                  🏛️ Open Official ORPP Portal
                </a>
              </div>
            </div>
          </div>

          {/* Article 6 Membership Categories */}
          <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px', padding: '40px 30px' }}>
            <h2 className="text-white text-center" style={{ marginBottom: '10px' }}>
              Article 6 — Statutory Membership Categories &amp; Fees
            </h2>
            <p className="lead text-center" style={{ marginBottom: '32px' }}>
              Under Clause 6.1 of the SDP Constitution, party membership is categorized as follows:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', marginBottom: '24px' }}>
              {categories.map((cat, idx) => (
                <div key={idx} style={{ background: 'rgba(0,0,0,0.35)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <span style={{ background: '#c40062', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>Clause {cat.clause}</span>
                  <h3 style={{ color: '#ffeb3b', fontSize: '1rem', marginTop: '10px', marginBottom: '8px' }}>{cat.name}</h3>
                  <p style={{ fontSize: '0.83rem', color: '#3bd8f7', fontWeight: 700, marginBottom: '4px' }}>Entrance: {cat.entrance}</p>
                  <p style={{ fontSize: '0.82rem', color: '#ffffff', marginBottom: '8px' }}>Sub: {cat.subscription}</p>
                  <span style={{ fontSize: '0.76rem', color: '#3cd070', fontWeight: 700, background: 'rgba(60,208,112,0.12)', padding: '3px 8px', borderRadius: '4px' }}>
                    📜 {cat.credential}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
