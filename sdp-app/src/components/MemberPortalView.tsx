"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import MembershipCard from '@/components/MembershipCard';
import {
  DIASPORA_COUNTRIES,
  KENYA_COUNTIES,
  SPECIAL_INTEREST_GROUPS,
  getConstituenciesByCounty,
  getWardsByConstituency,
} from '@/lib/registrationData';

export default function MemberPortalView({
  initialMember,
  onLogout,
}: {
  initialMember: any;
  onLogout: () => void;
}) {
  const [member, setMember] = useState<any>(initialMember);
  const [activeAction, setActiveAction] = useState<'none' | 'edit' | 'resign'>('none');

  // OTP state
  const [otpChallengeToken, setOtpChallengeToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  // Edit profile state
  const [editPhone, setEditPhone] = useState(member.phone || '');
  const [editEmail, setEditEmail] = useState(member.email || '');
  const [editDiaspora, setEditDiaspora] = useState<boolean>(Boolean(member.is_diaspora));
  const [editCountry, setEditCountry] = useState(member.diaspora_country || '');
  const [editCity, setEditCity] = useState(member.diaspora_city || '');
  const [editCounty, setEditCounty] = useState(member.county || '');
  const [editConstituency, setEditConstituency] = useState(member.constituency || '');
  const [editWard, setEditWard] = useState(member.ward || '');
  const [editSig, setEditSig] = useState(member.sig || 'None');

  // Resign state
  const [resignReason, setResignReason] = useState('');
  const [resignConfirm, setResignConfirm] = useState(false);

  // Action feedback
  const [actionLoading, setActionLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const constituencies = useMemo(() => getConstituenciesByCounty(editCounty), [editCounty]);
  const wards = useMemo(
    () => getWardsByConstituency(editCounty, editConstituency),
    [editCounty, editConstituency]
  );

  const isResigned = member.membership_status === 'Resigned';
  const initials = member.name
    ? member.name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SD';
  const memberIdCode = 'SDP-KE-' + (member.id ? String(member.id).padStart(6, '0') : '202601');

  const requestOtp = async (purpose: 'edit_profile' | 'resign_membership') => {
    setOtpLoading(true);
    setOtpMessage('');
    setSandboxOtp('');
    setActionFeedback(null);

    try {
      const res = await fetch('/api/member/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ purpose, id_number: member.id_number }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpChallengeToken(data.challengeToken);
        setOtpMessage(data.message);
        if (data.sandboxOtp) setSandboxOtp(data.sandboxOtp);
      } else {
        setActionFeedback({ ok: false, msg: data.error || 'Failed to issue OTP.' });
      }
    } catch {
      setActionFeedback({ ok: false, msg: 'Network error requesting OTP.' });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionFeedback(null);

    try {
      const res = await fetch('/api/member/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_number: member.id_number,
          otp_code: otpCode,
          challenge_token: otpChallengeToken,
          phone: editPhone,
          email: editEmail,
          is_diaspora: editDiaspora,
          diaspora_country: editCountry,
          diaspora_city: editCity,
          county: editDiaspora ? 'Diaspora' : editCounty,
          constituency: editConstituency,
          ward: editWard,
          sig: editSig,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMember(data.member);
        setActionFeedback({ ok: true, msg: data.message });
        setOtpCode('');
        setOtpChallengeToken('');
        setSandboxOtp('');
      } else {
        setActionFeedback({ ok: false, msg: data.error || 'Update failed.' });
      }
    } catch {
      setActionFeedback({ ok: false, msg: 'Network error.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleResignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resignConfirm) {
      setActionFeedback({ ok: false, msg: 'Please check the formal resignation declaration.' });
      return;
    }
    setActionLoading(true);
    setActionFeedback(null);

    try {
      const res = await fetch('/api/member/resign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_number: member.id_number,
          otp_code: otpCode,
          challenge_token: otpChallengeToken,
          reason: resignReason,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMember(data.member);
        setActionFeedback({ ok: true, msg: data.message });
        setOtpCode('');
        setOtpChallengeToken('');
        setSandboxOtp('');
        setActiveAction('none');
      } else {
        setActionFeedback({ ok: false, msg: data.error || 'Resignation failed.' });
      }
    } catch {
      setActionFeedback({ ok: false, msg: 'Network error.' });
    } finally {
      setActionLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    fontSize: '0.92rem',
    color: '#000',
    background: '#fff',
    marginBottom: '12px',
  };

  return (
    <>
      <section className="hero-section" style={{ minHeight: '28vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Member <span className="highlight-magenta animated-accent">Portal</span></h1>
          <p>Official Statutory Party Register | Form PPM1 Record &amp; OTP Self-Service</p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container" style={{ maxWidth: '1080px' }}>
          {/* Top Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '16px',
              padding: '20px 28px',
              marginBottom: '28px',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: isResigned ? '#555' : 'linear-gradient(135deg, #c40062, #99004d)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  color: '#ffffff',
                  border: '2px solid rgba(255,255,255,0.3)',
                }}
              >
                {initials}
              </div>
              <div>
                <p style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>{member.name}</p>
                <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                  National ID: <strong>{member.id_number}</strong> &nbsp;·&nbsp;{' '}
                  <span style={{ color: isResigned ? '#ffeb3b' : '#3cd070', fontWeight: 700 }}>
                    {isResigned ? '● Formally Resigned / Exited' : '● Active Member'}
                  </span>
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {!isResigned && (
                <>
                  <a
                    href={`/api/documents/download?id=constitution&id_number=${encodeURIComponent(member.id_number || '')}&phone=${encodeURIComponent(member.phone || '')}`}
                    download
                    style={{
                      background: '#0077aa',
                      border: '1px solid #3bd8f7',
                      color: '#ffffff',
                      padding: '10px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      textDecoration: 'none',
                      display: 'inline-block',
                    }}
                  >
                    📥 Download Approved Constitution
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    style={{
                      background: 'linear-gradient(135deg, #c40062, #ff3e9d)',
                      border: 'none',
                      color: '#ffffff',
                      padding: '10px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                    }}
                  >
                    🖨️ Print Card
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onLogout}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#ffffff',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
              >
                🚪 Log Out
              </button>
            </div>
          </div>

          {isResigned && (
            <div
              style={{
                background: 'rgba(255,235,59,0.12)',
                border: '1.5px solid #ffeb3b',
                borderRadius: '14px',
                padding: '20px',
                marginBottom: '28px',
              }}
            >
              <h3 style={{ color: '#ffeb3b', marginBottom: '6px' }}>📜 Formal Resignation Recorded</h3>
              <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6 }}>
                You formally exited SDP Kenya on <strong>{member.resigned_at ? new Date(member.resigned_at).toLocaleString() : 'record'}</strong>.
                Per the Political Parties Act (Cap. 7D / Cap. 70) and Data Protection Act, your historical consent and exit record is preserved for statutory audit while active membership privileges are deactivated.
              </p>
            </div>
          )}

          {actionFeedback && (
            <div
              style={{
                background: actionFeedback.ok ? 'rgba(60,208,112,0.15)' : 'rgba(255,235,59,0.15)',
                border: `1px solid ${actionFeedback.ok ? '#3cd070' : '#ffeb3b'}`,
                borderRadius: '10px',
                padding: '14px 18px',
                marginBottom: '24px',
              }}
            >
              <p style={{ margin: 0, fontWeight: 700, color: actionFeedback.ok ? '#3cd070' : '#ffeb3b' }}>
                {actionFeedback.ok ? '✅ ' : '⚠️ '}
                {actionFeedback.msg}
              </p>
            </div>
          )}

          {/* Main 2-Column Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px', marginBottom: '32px' }}>
            {/* Card Column */}
            <div className="bg-surface" style={{ padding: '28px', borderRadius: '18px', textAlign: 'center' }}>
              <h3 style={{ color: '#ffeb3b', fontSize: '1.2rem', marginBottom: '16px' }}>
                💳 Official Digital Membership Credential
              </h3>
              {isResigned ? (
                <div style={{ padding: '32px 20px', background: 'rgba(0,0,0,0.45)', borderRadius: '14px', border: '1px dashed rgba(255,255,255,0.3)' }}>
                  <p style={{ fontWeight: 700, color: '#ffeb3b', marginBottom: '8px' }}>Membership Deactivated (Resigned)</p>
                  <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                    Digital card printing is disabled following formal party exit.
                  </p>
                </div>
              ) : (
                <MembershipCard
                  name={member.name}
                  idNumber={member.id_number}
                  memberRef={memberIdCode}
                  category={member.category}
                  county={member.county}
                  constituency={member.constituency}
                  ward={member.ward}
                  issueDate={member.created_at ? new Date(member.created_at).toLocaleDateString('en-GB') : undefined}
                />
              )}
            </div>

            {/* Form PPM1 Particulars */}
            <div className="bg-surface" style={{ padding: '28px', borderRadius: '18px' }}>
              <h3 style={{ color: '#3bd8f7', fontSize: '1.2rem', marginBottom: '16px' }}>
                📋 Statutory Particulars (Form PPM1)
              </h3>
              <table className="official-contact-table" style={{ fontSize: '0.88rem' }}>
                <tbody>
                  <tr><td>Surname</td><td style={{ fontWeight: 700 }}>{member.surname || '—'}</td></tr>
                  <tr><td>Other Names</td><td style={{ fontWeight: 700 }}>{member.other_names || '—'}</td></tr>
                  <tr><td>National ID</td><td>{member.id_number}</td></tr>
                  <tr><td>Date of Birth</td><td>{member.dob || '—'}</td></tr>
                  <tr><td>Sex</td><td>{member.sex || '—'}</td></tr>
                  <tr><td>Ethnicity</td><td>{member.ethnicity || '—'}</td></tr>
                  <tr><td>Religion</td><td>{member.religion || '—'}</td></tr>
                  <tr><td>Disability / NCPWD</td><td>{member.disability_status || 'No'}</td></tr>
                  <tr><td>Special Interest Group</td><td>{member.sig || 'None'}</td></tr>
                  <tr><td>Location</td><td>{member.is_diaspora ? `Diaspora: ${member.diaspora_city}, ${member.diaspora_country}` : `${member.county} · ${member.constituency} · ${member.ward}`}</td></tr>
                  <tr><td>Phone &amp; Email</td><td>{member.phone} · {member.email || '—'}</td></tr>
                  <tr><td>Membership Tier</td><td><span style={{ color: '#ffeb3b', fontWeight: 700 }}>{member.category || 'Ordinary Membership'}</span></td></tr>
                  <tr><td>Status</td><td><span style={{ color: isResigned ? '#ffeb3b' : '#3cd070', fontWeight: 700 }}>{member.membership_status || 'Active'}</span></td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* OTP-Protected Self-Service Controls */}
          {!isResigned && (
            <div className="bg-surface" style={{ padding: '28px', borderRadius: '18px', marginBottom: '32px' }}>
              <h3 style={{ color: '#ffeb3b', marginBottom: '8px' }}>🔐 OTP-Verified Self-Service Actions</h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', marginBottom: '16px' }}>
                Under the Data Protection Act and Political Parties Act, sensitive edits (rectification of particulars) and formal party resignation require One-Time Password (OTP) verification.
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAction(activeAction === 'edit' ? 'none' : 'edit');
                    setOtpChallengeToken('');
                    setOtpCode('');
                    setOtpMessage('');
                    setSandboxOtp('');
                    setActionFeedback(null);
                  }}
                  className="cta-button"
                  style={{ padding: '10px 18px', fontSize: '0.9rem', background: '#0077aa' }}
                >
                  ✏️ Rectify / Edit Particulars (OTP)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveAction(activeAction === 'resign' ? 'none' : 'resign');
                    setOtpChallengeToken('');
                    setOtpCode('');
                    setOtpMessage('');
                    setSandboxOtp('');
                    setActionFeedback(null);
                  }}
                  className="cta-button"
                  style={{ padding: '10px 18px', fontSize: '0.9rem', background: '#8a1c33' }}
                >
                  🚪 Formal Resignation / Exit Party (OTP)
                </button>
              </div>

              {/* EDIT PROFILE FORM */}
              {activeAction === 'edit' && (
                <form onSubmit={handleSaveEdit} style={{ background: 'rgba(0,0,0,0.4)', padding: '22px', borderRadius: '12px', border: '1px solid #3bd8f7' }}>
                  <h4 style={{ color: '#3bd8f7', marginBottom: '12px' }}>Rectify Contact, Location or SIG Details</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Phone Number *</label>
                      <input type="tel" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Email Address *</label>
                      <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} required style={inputStyle} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                      <input type="checkbox" checked={editDiaspora} onChange={(e) => setEditDiaspora(e.target.checked)} />
                      Diaspora Member (Living Abroad)
                    </label>
                  </div>

                  {editDiaspora ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <select value={editCountry} onChange={(e) => setEditCountry(e.target.value)} required style={inputStyle}>
                        <option value="">Select Country of Residence *</option>
                        {DIASPORA_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input type="text" placeholder="City / Region Abroad *" value={editCity} onChange={(e) => setEditCity(e.target.value)} required style={inputStyle} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <select
                        value={editCounty}
                        onChange={(e) => {
                          setEditCounty(e.target.value);
                          setEditConstituency('');
                          setEditWard('');
                        }}
                        required
                        style={inputStyle}
                      >
                        <option value="">Select County *</option>
                        {KENYA_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select
                        value={editConstituency}
                        onChange={(e) => {
                          setEditConstituency(e.target.value);
                          setEditWard('');
                        }}
                        disabled={!editCounty}
                        required
                        style={inputStyle}
                      >
                        <option value="">Select Constituency *</option>
                        {constituencies.map((co) => <option key={co} value={co}>{co}</option>)}
                      </select>
                      <select value={editWard} onChange={(e) => setEditWard(e.target.value)} disabled={!editConstituency} required style={inputStyle}>
                        <option value="">Select Ward *</option>
                        {wards.map((w) => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  )}

                  <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Special Interest Group (SIG)</label>
                  <select value={editSig} onChange={(e) => setEditSig(e.target.value)} style={inputStyle}>
                    {SPECIAL_INTEREST_GROUPS.map((g) => (
                      <option key={g.value} value={g.value} disabled={member.sex === 'Male' && g.value === 'Women'}>
                        {g.label}{member.sex === 'Male' && g.value === 'Women' ? ' (Ineligible for Male)' : ''}
                      </option>
                    ))}
                  </select>

                  {/* OTP Step */}
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '14px', borderRadius: '10px', marginBottom: '14px' }}>
                    <button
                      type="button"
                      onClick={() => requestOtp('edit_profile')}
                      disabled={otpLoading}
                      className="cta-button"
                      style={{ padding: '8px 16px', fontSize: '0.85rem', marginBottom: '10px' }}
                    >
                      {otpLoading ? '⏳ Sending OTP...' : '📲 Send 6-Digit OTP'}
                    </button>
                    {otpMessage && <p style={{ fontSize: '0.85rem', color: '#3cd070', margin: '0 0 8px' }}>{otpMessage}</p>}
                    {sandboxOtp && (
                      <p style={{ fontSize: '0.88rem', color: '#ffeb3b', fontWeight: 800, margin: '0 0 8px' }}>
                        Verification OTP Code: {sandboxOtp}
                      </p>
                    )}
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP Code *"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      style={{ ...inputStyle, marginBottom: 0 }}
                    />
                  </div>

                  <button type="submit" disabled={actionLoading || !otpChallengeToken} className="cta-button" style={{ padding: '11px 22px', fontSize: '0.92rem' }}>
                    {actionLoading ? '⏳ Saving...' : '✅ Confirm OTP & Save Changes'}
                  </button>
                </form>
              )}

              {/* FORMAL RESIGNATION FORM */}
              {activeAction === 'resign' && (
                <form onSubmit={handleResignSubmit} style={{ background: 'rgba(0,0,0,0.45)', padding: '22px', borderRadius: '12px', border: '1px solid #ff6b6b' }}>
                  <h4 style={{ color: '#ffeb3b', marginBottom: '8px' }}>Formal Resignation / Self-Exit from SDP Kenya</h4>
                  <p style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.85)', marginBottom: '14px', lineHeight: 1.6 }}>
                    In accordance with the Political Parties Act (Cap. 7D / Cap. 70), submitting this OTP-verified resignation updates your status to <strong>Resigned</strong> and logs an auditable exit timestamp so your statutory history remains intact without informal record erasure.
                  </p>

                  <textarea
                    placeholder="Reason for resignation (optional)"
                    value={resignReason}
                    onChange={(e) => setResignReason(e.target.value)}
                    rows={3}
                    style={inputStyle}
                  />

                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.86rem', marginBottom: '14px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={resignConfirm} onChange={(e) => setResignConfirm(e.target.checked)} style={{ marginTop: '4px' }} />
                    I formally resign my membership in the Social Democratic Party of Kenya (SDP) and understand my membership card will be deactivated while my statutory audit record is retained.
                  </label>

                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '14px', borderRadius: '10px', marginBottom: '14px' }}>
                    <button
                      type="button"
                      onClick={() => requestOtp('resign_membership')}
                      disabled={otpLoading}
                      className="cta-button"
                      style={{ padding: '8px 16px', fontSize: '0.85rem', marginBottom: '10px', background: '#8a1c33' }}
                    >
                      {otpLoading ? '⏳ Sending OTP...' : '📲 Request Resignation OTP'}
                    </button>
                    {otpMessage && <p style={{ fontSize: '0.85rem', color: '#3cd070', margin: '0 0 8px' }}>{otpMessage}</p>}
                    {sandboxOtp && (
                      <p style={{ fontSize: '0.88rem', color: '#ffeb3b', fontWeight: 800, margin: '0 0 8px' }}>
                        Verification OTP Code: {sandboxOtp}
                      </p>
                    )}
                    <input
                      type="text"
                      placeholder="Enter 6-digit Resignation OTP *"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      style={{ ...inputStyle, marginBottom: 0 }}
                    />
                  </div>

                  <button type="submit" disabled={actionLoading || !otpChallengeToken} className="cta-button" style={{ padding: '11px 22px', fontSize: '0.92rem', background: '#d9534f' }}>
                    {actionLoading ? '⏳ Processing Exit...' : '🚪 Verify OTP & Formally Resign'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Consent & Audit Log History */}
          <div className="bg-surface" style={{ padding: '26px', borderRadius: '18px', marginBottom: '32px' }}>
            <h3 style={{ color: '#3cd070', marginBottom: '12px' }}>🧾 Your Consent &amp; Statutory Audit Trail</h3>
            <p style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.8)', marginBottom: '14px' }}>
              Consent recorded on <strong>{member.consent_log?.timestamp ? new Date(member.consent_log.timestamp).toLocaleString() : new Date(member.created_at).toLocaleString()}</strong> · Version: <code>{member.consent_log?.version || 'PPM1-2026.1'}</code>
            </p>
            <div style={{ display: 'grid', gap: '8px' }}>
              {(member.audit_history && member.audit_history.length > 0
                ? member.audit_history
                : [
                    {
                      action: 'registration_consent',
                      timestamp: member.created_at,
                      method: 'digital_form_ppm1',
                      details: 'Initial Form PPM1 statutory consent recorded.',
                    },
                  ]
              ).map((entry: any, i: number) => (
                <div key={i} style={{ background: 'rgba(0,0,0,0.35)', padding: '10px 14px', borderRadius: '8px', fontSize: '0.84rem', borderLeft: '3px solid #3cd070' }}>
                  <strong style={{ color: '#ffeb3b' }}>{entry.action}</strong> · {new Date(entry.timestamp).toLocaleString()} ({entry.method})
                  <div style={{ color: 'rgba(255,255,255,0.85)', marginTop: '2px' }}>{entry.details}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <Link href="/documents" className="pillar-card text-center" style={{ textDecoration: 'none', padding: '18px' }}>
              <span style={{ fontSize: '1.6rem', display: 'block', marginBottom: '6px' }}>📄</span>
              <h4 style={{ color: '#ffffff', fontSize: '0.95rem', margin: 0 }}>SDP Party Documents</h4>
              <p style={{ fontSize: '0.78rem', margin: '4px 0 0', color: 'var(--color-teal)' }}>Abridged &amp; Full Requests</p>
            </Link>
            <Link href="/manifesto" className="pillar-card text-center" style={{ textDecoration: 'none', padding: '18px' }}>
              <span style={{ fontSize: '1.6rem', display: 'block', marginBottom: '6px' }}>📋</span>
              <h4 style={{ color: '#ffffff', fontSize: '0.95rem', margin: 0 }}>Party Manifesto</h4>
              <p style={{ fontSize: '0.78rem', margin: '4px 0 0', color: 'var(--color-teal)' }}>Our 5 Pillars</p>
            </Link>
            <Link href="/privacy" className="pillar-card text-center" style={{ textDecoration: 'none', padding: '18px' }}>
              <span style={{ fontSize: '1.6rem', display: 'block', marginBottom: '6px' }}>🛡️</span>
              <h4 style={{ color: '#ffffff', fontSize: '0.95rem', margin: 0 }}>Privacy &amp; Data Rights</h4>
              <p style={{ fontSize: '0.78rem', margin: '4px 0 0', color: 'var(--color-teal)' }}>Data Protection Act</p>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
