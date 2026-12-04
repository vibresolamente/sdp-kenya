"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import MembershipCard from '@/components/MembershipCard';
import {
  DIASPORA_COUNTRIES,
  ETHNICITIES,
  KENYA_COUNTIES,
  RELIGIONS,
  SPECIAL_INTEREST_GROUPS,
  calculateAge,
  getConstituenciesByCounty,
  getMaxDobForAdult,
  getWardsByConstituency,
} from '@/lib/registrationData';

export default function JoinUs() {
  // Step 1: Pre-registration dual-party & SDP conflict check
  const [checkId, setCheckId] = useState('');
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [checkError, setCheckError] = useState('');
  const [confirmedNoOtherParty, setConfirmedNoOtherParty] = useState(false);
  const [stepUnlocked, setStepUnlocked] = useState(false);

  // Step 2: Form PPM1 state
  const [category, setCategory] = useState('Ordinary Membership');
  const [surname, setSurname] = useState('');
  const [otherNames, setOtherNames] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [dob, setDob] = useState('');
  const [sex, setSex] = useState('');
  const [ethnicity, setEthnicity] = useState('');
  const [religion, setReligion] = useState('');
  const [disabilityStatus, setDisabilityStatus] = useState<'No' | 'Yes' | ''>('');
  const [ncpwdNumber, setNcpwdNumber] = useState('');
  const [sig, setSig] = useState('None');

  const [isDiaspora, setIsDiaspora] = useState(false);
  const [diasporaCountry, setDiasporaCountry] = useState('');
  const [diasporaCity, setDiasporaCity] = useState('');
  const [county, setCounty] = useState('');
  const [constituency, setConstituency] = useState('');
  const [ward, setWard] = useState('');

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);

  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [memberCard, setMemberCard] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const age = useMemo(() => calculateAge(dob), [dob]);
  const constituencies = useMemo(() => getConstituenciesByCounty(county), [county]);
  const wards = useMemo(() => getWardsByConstituency(county, constituency), [county, constituency]);
  const maxAdultDob = useMemo(() => getMaxDobForAdult(), []);

  // Pre-registration party conflict check
  const handlePreCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckError('');
    setCheckResult(null);

    const cleanId = checkId.replace(/\D/g, '');
    if (!/^\d{6,10}$/.test(cleanId)) {
      setCheckError('Please enter a valid numeric National ID (6 to 10 digits, numbers only).');
      return;
    }

    setCheckLoading(true);
    try {
      const res = await fetch(`/api/membership/check?id_number=${encodeURIComponent(cleanId)}`);
      const data = await res.json();
      if (res.ok) {
        setCheckResult(data);
        if (data.eligibleToProceed) {
          setIdNumber(cleanId);
        }
      } else {
        setCheckError(data.error || 'Unable to verify National ID.');
      }
    } catch {
      setCheckError('Network error checking membership register.');
    } finally {
      setCheckLoading(false);
    }
  };

  const handleUnlockForm = () => {
    if (!checkResult?.eligibleToProceed) {
      setCheckError('Please verify an eligible National ID first.');
      return;
    }
    if (!confirmedNoOtherParty) {
      setCheckError('Please confirm that you checked ORPP/eCitizen (*509#) and are not a member of another political party.');
      return;
    }
    setCheckError('');
    setStepUnlocked(true);
  };

  // Smart cross-check handlers
  const handleSexChange = (nextSex: string) => {
    setSex(nextSex);
    if (nextSex === 'Male' && sig === 'Women') {
      setSig('None');
      setError('Notice: Women Special Interest Group was cleared because Sex is set to Male.');
    } else {
      setError('');
    }
  };

  const handleDisabilityChange = (val: 'No' | 'Yes') => {
    setDisabilityStatus(val);
    if (val === 'No') {
      setNcpwdNumber('');
      if (sig === 'PWDs') setSig('None');
    } else if (val === 'Yes' && sig === 'None') {
      setSig('PWDs');
    }
  };

  const handleSigChange = (nextSig: string) => {
    if (sex === 'Male' && nextSig === 'Women') {
      setError('Validation Error: A member whose Sex is Male cannot select the Women Special Interest Group.');
      return;
    }
    if (nextSig === 'PWDs' && disabilityStatus !== 'Yes') {
      setDisabilityStatus('Yes');
    }
    setError('');
    setSig(nextSig);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (age === null || age < 18) {
      setError(`Age validation failed: You must be 18 years or older to register (current age: ${age ?? 'unknown'}).`);
      return;
    }
    if (sex === 'Male' && sig === 'Women') {
      setError('Validation error: Male members cannot register under the Women Special Interest Group.');
      return;
    }
    if (disabilityStatus === 'Yes' && !ncpwdNumber.trim()) {
      setError('Please enter your NCPWD Registration Number for Persons with Disabilities.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }
    if (!consentAgreed) {
      setError('You must accept the statutory declaration and consent log to submit.');
      return;
    }

    setLoading(true);
    setStatus('Validating Form PPM1 particulars & recording consent log...');

    try {
      const response = await fetch('/api/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          surname,
          other_names: otherNames,
          id_number: idNumber,
          dob,
          sex,
          ethnicity,
          religion,
          disability_status: disabilityStatus,
          ncpwd_number: ncpwdNumber,
          sig,
          is_diaspora: isDiaspora,
          diaspora_country: diasporaCountry,
          diaspora_city: diasporaCity,
          county: isDiaspora ? (county || 'Diaspora') : county,
          constituency: isDiaspora ? diasporaCountry : constituency,
          ward: isDiaspora ? diasporaCity : ward,
          phone,
          email,
          password,
          consent_agreed: consentAgreed,
        }),
      });

      const resData = await response.json();

      if (response.ok) {
        setStatus('Registration Successful! Your Form PPM1 record and consent audit have been saved.');
        setMemberCard({
          id: resData.memberRef || 'SDP-KE-' + idNumber.slice(-6).padStart(6, '0'),
          name: `${surname.toUpperCase()} ${otherNames.toUpperCase()}`,
          id_number: idNumber,
          county: isDiaspora ? 'Diaspora' : county,
          constituency: isDiaspora ? diasporaCountry : constituency,
          ward: isDiaspora ? diasporaCity : ward,
          category,
          date: new Date().toLocaleDateString('en-GB'),
        });
      } else {
        setError(resData.error || 'Failed to submit application. Please check all fields.');
        setStatus('');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    color: '#000000',
    backgroundColor: '#ffffff',
    border: '1.5px solid #cbd5e0',
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '0.95rem',
    width: '100%',
    marginBottom: '12px',
    outline: 'none',
    fontWeight: 500,
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.84rem',
    fontWeight: 700,
    color: 'rgba(255,255,255,0.92)',
    marginBottom: '5px',
  };

  const sectionLabel: React.CSSProperties = {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#3bd8f7',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    marginBottom: '14px',
    marginTop: '24px',
    display: 'block',
    borderBottom: '1px solid rgba(59,216,247,0.3)',
    paddingBottom: '6px',
  };

  return (
    <>
      <section className="hero-section" style={{ minHeight: '28vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Join <span className="highlight-magenta animated-accent">SDP Kenya</span></h1>
          <p>Clean, Guided Form PPM1 Member Registration — Kenya Residents &amp; Kenyan Diaspora.</p>
        </div>
      </section>

      <section id="join-us" className="content-padding">
        <div className="container" style={{ maxWidth: '880px' }}>

          {/* Compact Top Utility Strip (No cramping left sidebar!) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              background: 'rgba(0,0,0,0.45)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '14px',
              padding: '14px 20px',
              marginBottom: '26px',
            }}
          >
            <div style={{ fontSize: '0.9rem' }}>
              <strong style={{ color: '#ffeb3b' }}>Already an SDP Member?</strong>{' '}
              <span style={{ color: 'rgba(255,255,255,0.82)' }}>Access your digital card, OTP profile updates, or formal exit.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Link href="/membership" className="cta-button" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                🔐 Member Portal Login
              </Link>
              <Link href="/#faq" className="cta-button" style={{ padding: '8px 16px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.3)' }}>
                ❓ Registration FAQs
              </Link>
            </div>
          </div>

          {/* Step Indicator */}
          {!memberCard && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: '12px',
                  background: !stepUnlocked ? 'rgba(196,0,98,0.25)' : 'rgba(60,208,112,0.15)',
                  border: !stepUnlocked ? '2px solid #ff0090' : '1px solid #3cd070',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: !stepUnlocked ? '#ffeb3b' : '#3cd070' }}>
                  STEP 1 {!stepUnlocked ? '(CURRENT)' : '✓ COMPLETED'}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>Pre-Registration Party Check</div>
              </div>
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: '12px',
                  background: stepUnlocked ? 'rgba(196,0,98,0.25)' : 'rgba(0,0,0,0.35)',
                  border: stepUnlocked ? '2px solid #ff0090' : '1px solid rgba(255,255,255,0.2)',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: stepUnlocked ? '#ffeb3b' : 'rgba(255,255,255,0.6)' }}>
                  STEP 2 {stepUnlocked ? '(CURRENT)' : '(LOCKED UNTIL CHECK)'}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>Form PPM1 Membership Application</div>
              </div>
            </div>
          )}

          {/* MAIN FOCUSED WORKSPACE */}
          <div className="bg-surface" style={{ padding: '38px 34px', borderRadius: '18px' }}>
            {memberCard ? (
              <div className="text-center" style={{ padding: '24px', background: 'rgba(0,0,0,0.5)', borderRadius: '16px', border: '2px solid #c40062' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🎉</div>
                <h2 style={{ color: '#ffeb3b', marginBottom: '8px' }}>Registration Successful!</h2>
                <p style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '24px', fontSize: '0.95rem' }}>
                  Your Form PPM1 digital registration and consent audit log have been saved. You can download your card below or sign in to the Member Portal.
                </p>

                <div style={{ margin: '20px 0 28px' }}>
                  <MembershipCard
                    name={memberCard.name}
                    idNumber={memberCard.id_number}
                    memberRef={memberCard.id}
                    category={memberCard.category}
                    county={memberCard.county}
                    constituency={memberCard.constituency}
                    ward={memberCard.ward}
                    issueDate={memberCard.date}
                  />
                </div>

                <div className="no-print" style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link href="/membership" className="cta-button" style={{ fontSize: '0.9rem' }}>
                    🔐 Login to Member Portal
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMemberCard(null);
                      setStepUnlocked(false);
                      setCheckResult(null);
                      setConfirmedNoOtherParty(false);
                      setStatus('');
                      setError('');
                    }}
                    className="cta-button"
                    style={{ fontSize: '0.9rem', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)' }}
                  >
                    Register Another Member
                  </button>
                </div>
              </div>
            ) : !stepUnlocked ? (
              /* ── STEP 1: PRE-REGISTRATION MEMBERSHIP & DUAL-PARTY CHECK ── */
              <div>
                <h2 style={{ color: '#ffeb3b', marginBottom: '8px' }}>
                  Step 1: Pre-Registration Membership &amp; Party Conflict Check
                </h2>
                <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.9)', lineHeight: 1.65, marginBottom: '20px' }}>
                  Under the <strong>Political Parties Act (Cap. 7D / Cap. 70)</strong>, you cannot belong to more than one political party simultaneously. Check your National ID below before filling out the registration form to save time and avoid invalid submissions.
                </p>

                <form onSubmit={handlePreCheck} style={{ background: 'rgba(0,0,0,0.35)', padding: '22px', borderRadius: '12px', border: '1px solid rgba(59,216,247,0.3)', marginBottom: '20px' }}>
                  <label htmlFor="precheck-id" style={labelStyle}>
                    Enter Your Kenyan National ID Number (Digits Only, 6–10 digits) *
                  </label>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <input
                      id="precheck-id"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{6,10}"
                      maxLength={10}
                      placeholder="e.g. 22105536"
                      value={checkId}
                      onChange={(e) => setCheckId(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      required
                      style={{ ...inputStyle, flex: 1, minWidth: '220px', marginBottom: 0 }}
                    />
                    <button type="submit" disabled={checkLoading} className="cta-button" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
                      {checkLoading ? '⏳ Checking...' : '🔍 Check SDP Register'}
                    </button>
                  </div>
                </form>

                {/* External ORPP / eCitizen Verification Box */}
                <div style={{ background: 'rgba(59,216,247,0.08)', padding: '18px', borderRadius: '12px', border: '1px solid rgba(59,216,247,0.28)', marginBottom: '20px' }}>
                  <h4 style={{ color: '#3bd8f7', marginBottom: '6px' }}>🏛️ Check Other Political Parties (ORPP / eCitizen)</h4>
                  <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.88)', marginBottom: '10px', lineHeight: 1.6 }}>
                    To verify whether your ID is registered under any other political party in Kenya, dial <strong>*509#</strong> on your mobile phone or check on the official ORPP / eCitizen Political Parties portal before continuing:
                  </p>
                  <a
                    href="https://orpp.or.ke/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-button"
                    style={{ padding: '8px 16px', fontSize: '0.84rem', background: '#ffffff', color: '#c40062', fontWeight: 800 }}
                  >
                    Open ORPP Official Portal (orpp.or.ke) ↗
                  </a>
                </div>

                {checkError && (
                  <p style={{ color: '#ffeb3b', fontWeight: 700, padding: '12px', background: 'rgba(255,235,59,0.12)', borderRadius: '8px', marginBottom: '16px' }}>
                    ⚠️ {checkError}
                  </p>
                )}

                {checkResult && (
                  <div
                    style={{
                      padding: '20px',
                      borderRadius: '12px',
                      background: checkResult.eligibleToProceed ? 'rgba(60,208,112,0.12)' : 'rgba(255,235,59,0.12)',
                      border: `1.5px solid ${checkResult.eligibleToProceed ? '#3cd070' : '#ffeb3b'}`,
                    }}
                  >
                    <h4 style={{ color: checkResult.eligibleToProceed ? '#3cd070' : '#ffeb3b', marginBottom: '6px' }}>
                      Status: {checkResult.status}
                    </h4>
                    <p style={{ fontSize: '0.92rem', marginBottom: '14px', lineHeight: 1.6 }}>{checkResult.message}</p>

                    {checkResult.eligibleToProceed ? (
                      <>
                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.9rem', marginBottom: '16px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={confirmedNoOtherParty}
                            onChange={(e) => setConfirmedNoOtherParty(e.target.checked)}
                            style={{ width: '18px', height: '18px', marginTop: '3px', accentColor: '#c40062' }}
                          />
                          <span>
                            I confirm that I have verified my party status (via ORPP / eCitizen / *509#) and I am <strong>not currently registered in any other political party</strong>.
                          </span>
                        </label>
                        <button type="button" onClick={handleUnlockForm} className="cta-button" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>
                          Continue to Form PPM1 Registration →
                        </button>
                      </>
                    ) : (
                      <Link href="/membership" className="cta-button" style={{ fontSize: '0.9rem', padding: '10px 20px' }}>
                        🔐 Go to Member Portal Login
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* ── STEP 2: FULL FORM PPM1 REGISTRATION ── */
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <h2 style={{ marginBottom: '4px' }}>Form PPM1 — Member Registration</h2>
                    <p style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.75)', margin: 0 }}>
                      Pre-checked ID: <strong style={{ color: '#3cd070' }}>{idNumber}</strong> · All fields marked <span style={{ color: '#ff6b6b' }}>*</span> are mandatory.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStepUnlocked(false)}
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '8px', padding: '7px 14px', cursor: 'pointer', fontSize: '0.82rem' }}
                  >
                    ← Change ID / Re-check
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  {/* 1. Membership Category */}
                  <span style={sectionLabel}>1. Membership Category (Article 6.1) *</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} required style={inputStyle}>
                    <option value="Ordinary Membership">Ordinary Membership (Entrance Ksh 20 | Sub Ksh 10/mo)</option>
                    <option value="Bronze Membership">Bronze Membership (Entrance Ksh 20,000 | Sub Ksh 10,000/yr)</option>
                    <option value="Silver Membership">Silver Membership (Entrance Ksh 50,000 | Sub Ksh 25,000/yr)</option>
                    <option value="Gold Membership">Gold Membership (Entrance Ksh 100,000 | Sub Ksh 50,000/yr)</option>
                    <option value="Platinum Membership">Platinum Membership (Entrance Ksh 200,000 | Sub Ksh 100,000/yr)</option>
                    <option value="Affiliate Membership">Affiliate Membership — Organization (Entrance Ksh 300,000 | Sub Ksh 150,000/yr)</option>
                  </select>

                  {/* 2. Personal Particulars (Split Names, Numeric ID, 18+ DOB, Sex, Mandatory Ethnicity & Religion) */}
                  <span style={sectionLabel}>2. Personal Particulars (Aligned with ID / Form PPM1) *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label style={labelStyle}>Surname (Family Name) *</label>
                      <input type="text" placeholder="e.g. OMWANDASI" value={surname} onChange={(e) => setSurname(e.target.value)} required style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Other Names (First &amp; Middle) *</label>
                      <input type="text" placeholder="e.g. JARED DISHON" value={otherNames} onChange={(e) => setOtherNames(e.target.value)} required style={inputStyle} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label style={labelStyle}>National ID Number (Digits Only) *</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{6,10}"
                        maxLength={10}
                        placeholder="6–10 digits (numbers only)"
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        required
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Date of Birth (Must be 18+ Years) *</label>
                      <input
                        type="date"
                        max={maxAdultDob}
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        required
                        style={inputStyle}
                      />
                      {age !== null && age < 18 && (
                        <p style={{ color: '#ffeb3b', fontSize: '0.8rem', marginTop: '-8px', marginBottom: '10px', fontWeight: 700 }}>
                          ⚠️ Applicants under 18 years old cannot register (Age: {age}).
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label style={labelStyle}>Sex *</label>
                      <select value={sex} onChange={(e) => handleSexChange(e.target.value)} required style={inputStyle}>
                        <option value="">Select Sex *</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Ethnicity / Community *</label>
                      <select value={ethnicity} onChange={(e) => setEthnicity(e.target.value)} required style={inputStyle}>
                        <option value="">Select Ethnicity *</option>
                        {ETHNICITIES.map((eth) => (
                          <option key={eth} value={eth}>{eth}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Religion *</label>
                      <select value={religion} onChange={(e) => setReligion(e.target.value)} required style={inputStyle}>
                        <option value="">Select Religion *</option>
                        {RELIGIONS.map((rel) => (
                          <option key={rel} value={rel}>{rel}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Disability Radio & Conditional NCPWD Number + SIG Smart Check */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ marginTop: '6px' }}>
                    <div style={{ background: 'rgba(0,0,0,0.28)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.18)', marginBottom: '12px' }}>
                      <label style={labelStyle}>Disability Status (Person with Disability)? *</label>
                      <div style={{ display: 'flex', gap: '20px', marginTop: '8px', marginBottom: disabilityStatus === 'Yes' ? '12px' : '0' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="disability_radio"
                            value="No"
                            checked={disabilityStatus === 'No'}
                            onChange={() => handleDisabilityChange('No')}
                            required
                          />
                          No
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="disability_radio"
                            value="Yes"
                            checked={disabilityStatus === 'Yes'}
                            onChange={() => handleDisabilityChange('Yes')}
                            required
                          />
                          Yes
                        </label>
                      </div>
                      {disabilityStatus === 'Yes' && (
                        <div>
                          <label style={{ ...labelStyle, color: '#ffeb3b' }}>NCPWD Registration Number *</label>
                          <input
                            type="text"
                            placeholder="e.g. NCPWD/P/123456"
                            value={ncpwdNumber}
                            onChange={(e) => setNcpwdNumber(e.target.value.toUpperCase())}
                            required
                            style={{ ...inputStyle, marginBottom: 0 }}
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label style={labelStyle}>Special Interest Group (SIG)</label>
                      <select value={sig} onChange={(e) => handleSigChange(e.target.value)} style={inputStyle}>
                        {SPECIAL_INTEREST_GROUPS.map((g) => {
                          const disabledMaleWomen = sex === 'Male' && g.value === 'Women';
                          const disabledYouthAge = age !== null && age > 35 && g.value === 'Youth';
                          return (
                            <option key={g.value} value={g.value} disabled={disabledMaleWomen || disabledYouthAge}>
                              {g.label}
                              {disabledMaleWomen ? ' (Blocked: Sex is Male)' : ''}
                              {disabledYouthAge ? ' (Age 18–35 only)' : ''}
                            </option>
                          );
                        })}
                      </select>
                      <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', marginTop: '-6px' }}>
                        SIG options automatically validate against Sex, Age, and Disability Status.
                      </p>
                    </div>
                  </div>

                  {/* 3. Contact & Cascading Location / Diaspora (NO Postal Address) */}
                  <span style={sectionLabel}>3. Contact &amp; Electoral Location / Diaspora *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label style={labelStyle}>
                        {isDiaspora ? 'International Mobile Number *' : 'Kenyan Mobile Number (07... / 01... / +254...) *'}
                      </label>
                      <input
                        type="tel"
                        placeholder={isDiaspora ? 'e.g. +447911123456' : 'e.g. 0712345678'}
                        value={phone}
                        maxLength={13}
                        onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, '').slice(0, 13))}
                        required
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Email Address (Required for OTP Security) *</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  {/* Diaspora vs Kenya Resident Toggle */}
                  <div style={{ background: 'rgba(59,216,247,0.08)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(59,216,247,0.28)', marginBottom: '14px' }}>
                    <label style={{ ...labelStyle, color: '#3bd8f7', marginBottom: '8px' }}>Membership Residence Category *</label>
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                        <input
                          type="radio"
                          name="residence_mode"
                          checked={!isDiaspora}
                          onChange={() => {
                            setIsDiaspora(false);
                            setDiasporaCountry('');
                            setDiasporaCity('');
                            setConstituency('');
                            setWard('');
                          }}
                        />
                        🇰🇪 Kenya Resident (47 Counties)
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                        <input
                          type="radio"
                          name="residence_mode"
                          checked={isDiaspora}
                          onChange={() => {
                            setIsDiaspora(true);
                            setCounty('');
                            setConstituency('');
                            setWard('');
                            if (sig === 'None') setSig('Diaspora');
                          }}
                        />
                        🌍 Kenyan Diaspora (Living Abroad)
                      </label>
                    </div>
                  </div>

                  {isDiaspora ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label style={labelStyle}>Country of Residence *</label>
                        <select value={diasporaCountry} onChange={(e) => setDiasporaCountry(e.target.value)} required style={inputStyle}>
                          <option value="">Select Country *</option>
                          {DIASPORA_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>City / State Abroad *</label>
                        <input type="text" placeholder="e.g. London / Dallas" value={diasporaCity} onChange={(e) => setDiasporaCity(e.target.value)} required style={inputStyle} />
                      </div>
                      <div>
                        <label style={labelStyle}>Kenyan Home County (Optional)</label>
                        <select value={county} onChange={(e) => setCounty(e.target.value)} style={inputStyle}>
                          <option value="">Diaspora (General)</option>
                          {KENYA_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label style={labelStyle}>County *</label>
                        <select
                          value={county}
                          onChange={(e) => {
                            setCounty(e.target.value);
                            setConstituency('');
                            setWard('');
                          }}
                          required
                          style={inputStyle}
                        >
                          <option value="">Select County *</option>
                          {KENYA_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Constituency *</label>
                        <select
                          value={constituency}
                          onChange={(e) => {
                            setConstituency(e.target.value);
                            setWard('');
                          }}
                          disabled={!county}
                          required
                          style={inputStyle}
                        >
                          <option value="">{county ? 'Select Constituency *' : 'Select County First'}</option>
                          {constituencies.map((co) => <option key={co} value={co}>{co}</option>)}
                        </select>
                      </div>
                      <div>
                        <label style={labelStyle}>Electoral Ward *</label>
                        <select value={ward} onChange={(e) => setWard(e.target.value)} disabled={!constituency} required style={inputStyle}>
                          <option value="">{constituency ? 'Select Ward *' : 'Select Constituency First'}</option>
                          {wards.map((w) => <option key={w} value={w}>{w}</option>)}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* 4. Member Portal Password */}
                  <span style={sectionLabel}>4. Create Member Portal Password *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div style={{ position: 'relative', width: '100%' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create Password (min. 6 chars) *"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        style={{ ...inputStyle, paddingRight: '46px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                      >
                        {showPassword ? '👁️' : '🔒'}
                      </button>
                    </div>
                    <div style={{ position: 'relative', width: '100%' }}>
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Confirm Password *"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        style={{ ...inputStyle, paddingRight: '46px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        aria-label={showConfirm ? 'Hide password' : 'Show password'}
                        style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                      >
                        {showConfirm ? '👁️' : '🔒'}
                      </button>
                    </div>
                  </div>

                  {/* 5. Statutory Declaration & Consent Logging */}
                  <span style={sectionLabel}>5. Statutory Declaration &amp; Consent Audit *</span>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '22px', background: 'rgba(0,0,0,0.32)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.18)' }}>
                    <input
                      type="checkbox"
                      id="consent"
                      checked={consentAgreed}
                      onChange={(e) => setConsentAgreed(e.target.checked)}
                      style={{ width: '18px', height: '18px', marginTop: '4px', cursor: 'pointer', accentColor: '#c40062', flexShrink: 0 }}
                      required
                    />
                    <label htmlFor="consent" style={{ fontSize: '0.87rem', color: 'rgba(255,255,255,0.92)', cursor: 'pointer', lineHeight: '1.6' }}>
                      I declare that I am a citizen of Kenya aged 18 years or above, and <strong>I am not a registered member of any other political party</strong>. I consent to statutory data processing under the Political Parties Act (Cap. 7D / Cap. 70), Data Protection Act, and ORPP/IPPMS guidelines as set out in the{' '}
                      <Link href="/privacy" style={{ color: '#ffeb3b', textDecoration: 'underline' }}>Privacy Policy</Link>. My consent timestamp and submission method will be logged for compliance audit. *
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="cta-button"
                    disabled={loading}
                    style={{ width: '100%', fontSize: '1.05rem', padding: '15px', opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
                  >
                    {loading ? '⏳ Validating & Saving...' : '✅ Submit Form PPM1 & Generate Credential'}
                  </button>

                  {status && (
                    <p style={{ marginTop: '16px', textAlign: 'center', fontWeight: 700, color: '#3bd8f7', padding: '12px', background: 'rgba(59,216,247,0.1)', borderRadius: '8px' }}>
                      {status}
                    </p>
                  )}
                  {error && (
                    <p style={{ marginTop: '16px', textAlign: 'center', fontWeight: 700, color: '#ffeb3b', padding: '12px', background: 'rgba(255,235,59,0.1)', borderRadius: '8px', border: '1px solid rgba(255,235,59,0.35)' }}>
                      ⚠️ {error}
                    </p>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
