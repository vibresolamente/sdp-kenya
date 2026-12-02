import crypto from 'crypto';
import nodemailer from 'nodemailer';

const OTP_SECRET =
  process.env.OTP_SECRET ||
  process.env.ADMIN_PASSWORD ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'sdp-kenya-otp-fallback-key-2026';

export type OtpPurpose = 'edit_profile' | 'resign_membership' | 'reset_password';

interface OtpPayload {
  id_number: string;
  purpose: OtpPurpose;
  codeHash: string;
  exp: number;
}

function hashCode(code: string, idNumber: string, purpose: OtpPurpose): string {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${idNumber}:${purpose}:${code}`)
    .digest('hex');
}

export function createOtpChallenge(idNumber: string, purpose: OtpPurpose): {
  code: string;
  challengeToken: string;
  expiresAt: string;
} {
  const code = String(crypto.randomInt(100000, 999999));
  const exp = Date.now() + 10 * 60 * 1000; // 10 minutes
  const payload: OtpPayload = {
    id_number: idNumber.trim(),
    purpose,
    codeHash: hashCode(code, idNumber.trim(), purpose),
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', OTP_SECRET).update(encoded).digest('base64url');

  return {
    code,
    challengeToken: `${encoded}.${sig}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyOtpChallenge(
  challengeToken: string,
  code: string,
  idNumber: string,
  purpose: OtpPurpose
): { valid: boolean; error?: string } {
  if (!challengeToken || !code) {
    return { valid: false, error: 'OTP verification code and challenge token are required.' };
  }

  const parts = challengeToken.split('.');
  if (parts.length !== 2) {
    return { valid: false, error: 'Invalid OTP session token.' };
  }

  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', OTP_SECRET).update(encoded).digest('base64url');
  if (sig.length !== expectedSig.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return { valid: false, error: 'OTP token signature verification failed.' };
  }

  let payload: OtpPayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, error: 'Malformed OTP token.' };
  }

  if (Date.now() > payload.exp) {
    return { valid: false, error: 'OTP has expired. Please request a new one.' };
  }
  if (payload.id_number !== idNumber.trim() || payload.purpose !== purpose) {
    return { valid: false, error: 'OTP token does not match this member or action.' };
  }

  const candidateHash = hashCode(code.trim(), idNumber.trim(), purpose);
  if (candidateHash !== payload.codeHash) {
    return { valid: false, error: 'Incorrect OTP code. Please check your email and try again.' };
  }

  return { valid: true };
}

export async function dispatchOtpEmail(
  toEmail: string,
  memberName: string,
  code: string,
  purpose: OtpPurpose
): Promise<{ sent: boolean; channel: 'email' | 'sandbox' }> {
  const EMAIL_USER = process.env.EMAIL_USER;
  const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;
  const EMAIL_HOST = process.env.EMAIL_HOST;
  const EMAIL_PORT = Number(process.env.EMAIL_PORT) || 587;

  const actionLabels: Record<OtpPurpose, string> = {
    edit_profile: 'Member Particulars Rectification (Data Protection Act)',
    resign_membership: 'Formal Party Resignation / Membership Exit',
    reset_password: 'Member Portal Password Reset',
  };

  if (!EMAIL_USER || !EMAIL_PASSWORD || !EMAIL_HOST || !toEmail) {
    return { sent: false, channel: 'sandbox' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT,
      secure: EMAIL_PORT === 465,
      auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD },
    });

    await transporter.sendMail({
      from: `"SDP Kenya Secretariat" <${EMAIL_USER}>`,
      to: toEmail,
      subject: `[SDP Kenya] Your One-Time Password (OTP): ${code}`,
      text:
        `Dear ${memberName},\n\n` +
        `Your One-Time Password (OTP) for "${actionLabels[purpose]}" is:\n\n` +
        `    ${code}\n\n` +
        `This code expires in 10 minutes. Do not share it with anyone.\n` +
        `If you did not request this action, please contact SDP Kenya immediately at sdpkenya@gmail.com.\n\n` +
        `Social Democratic Party of Kenya (SDP) — Lwande Apartment, Room 52, Kakamega`,
    });

    return { sent: true, channel: 'email' };
  } catch (err) {
    console.warn('OTP email dispatch failed, falling back to sandbox delivery:', err);
    return { sent: false, channel: 'sandbox' };
  }
}
