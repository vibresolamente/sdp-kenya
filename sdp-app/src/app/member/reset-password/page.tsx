"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ResetPassword() {
  const [idNumber, setIdNumber] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const router = useRouter();

  const handleRequestOtp = async () => {
    setError('');
    setStatus('');
    if (!/^\d{6,10}$/.test(idNumber.trim()) || !email.trim()) {
      setError('Enter your numeric National ID and registered Email first.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch('/api/member/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose: 'reset_password',
          id_number: idNumber.trim(),
          email: email.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setChallengeToken(data.challengeToken);
        setStatus(data.message);
        if (data.sandboxOtp) setSandboxOtp(data.sandboxOtp);
      } else {
        setError(data.error || 'Could not issue OTP.');
      }
    } catch {
      setError('Network error sending OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Verifying OTP & updating password...');
    setError('');

    try {
      const response = await fetch('/api/member/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_number: idNumber.trim(),
          email: email.trim(),
          new_password: newPassword,
          otp_code: otpCode,
          challenge_token: challengeToken,
        }),
      });

      if (response.ok) {
        setStatus('Password updated successfully! Redirecting to login...');
        setTimeout(() => {
          router.push('/member/login');
        }, 2000);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Verification failed. Please check details.');
        setStatus('');
      }
    } catch {
      setError('An error occurred during password reset.');
      setStatus('');
    }
  };

  return (
    <section className="content-padding" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: '500px' }}>
        <div className="bg-surface" style={{ padding: '40px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <h1 className="text-center" style={{ fontSize: '2rem', marginBottom: '10px' }}>
            Reset <span className="highlight-magenta animated-accent">Password</span>
          </h1>
          <p className="text-center mb-4" style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
            Verify your registration details with a 6-digit OTP to update your portal password.
          </p>

          <form onSubmit={handleReset} className="contact-form">
            <input
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="National ID Number (Digits Only)"
              required
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered Email Address"
              required
            />

            <button
              type="button"
              onClick={handleRequestOtp}
              disabled={otpLoading}
              className="cta-button"
              style={{ width: '100%', marginBottom: '14px', background: '#0077aa', padding: '10px', fontSize: '0.9rem' }}
            >
              {otpLoading ? '⏳ Sending OTP...' : '📲 Request 6-Digit Security OTP'}
            </button>

            {sandboxOtp && (
              <p style={{ color: '#ffeb3b', fontWeight: 800, fontSize: '0.9rem', marginBottom: '10px', textAlign: 'center' }}>
                Verification OTP Code: {sandboxOtp}
              </p>
            )}

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-Digit OTP Code"
              required
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Choose New Password (min. 6 chars)"
              minLength={6}
              required
            />
            <button
              type="submit"
              className="cta-button"
              disabled={!challengeToken}
              style={{ width: '100%', marginTop: '10px', opacity: challengeToken ? 1 : 0.6 }}
            >
              Verify OTP &amp; Reset Password
            </button>
          </form>

          {status && <p className="text-center mt-5 font-bold" style={{ color: 'var(--color-teal)' }}>{status}</p>}
          {error && <p className="text-center mt-5 font-bold" style={{ color: '#ffeb3b' }}>⚠️ {error}</p>}

          <p className="text-center mt-5" style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            Remembered your password? <Link href="/member/login" className="read-more-link" style={{ marginTop: 0 }}>Log in here</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
