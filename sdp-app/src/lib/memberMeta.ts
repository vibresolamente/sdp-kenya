export interface AuditEntry {
  action: string;
  timestamp: string;
  method: string;
  details: string;
  ip?: string;
}

export interface MemberExtendedMeta {
  surname?: string;
  other_names?: string;
  ncpwd_number?: string;
  sig?: string;
  is_diaspora?: boolean;
  diaspora_country?: string;
  diaspora_city?: string;
  membership_status?: 'Active' | 'Resigned';
  resigned_at?: string;
  resign_reason?: string;
  consent_log?: {
    agreed: boolean;
    timestamp: string;
    version: string;
    method: string;
    ip?: string;
    user_agent?: string;
    statement?: string;
  };
  audit_history?: AuditEntry[];
  notes?: string;
}

const META_PREFIX = '__SDP_META__:';

export function encodeMemberMessage(meta: MemberExtendedMeta): string {
  return `${META_PREFIX}${JSON.stringify(meta)}`;
}

export function decodeMemberMeta(rawMessage: string | null | undefined, fallbackName?: string): MemberExtendedMeta {
  if (rawMessage && rawMessage.startsWith(META_PREFIX)) {
    try {
      const parsed = JSON.parse(rawMessage.slice(META_PREFIX.length));
      return {
        membership_status: 'Active',
        ...parsed,
      };
    } catch {
      // fall through
    }
  }

  const parts = (fallbackName || '').trim().split(/\s+/).filter(Boolean);
  return {
    surname: parts[0] || '',
    other_names: parts.slice(1).join(' ') || '',
    membership_status: 'Active',
    notes: rawMessage || '',
    audit_history: [],
  };
}

export function enrichMemberRecord(row: any) {
  const meta = decodeMemberMeta(row?.message, row?.name);
  const parts = (row?.name || '').trim().split(/\s+/).filter(Boolean);
  const surname = meta.surname || parts[0] || '';
  const other_names = meta.other_names || parts.slice(1).join(' ') || '';

  return {
    ...row,
    surname,
    other_names,
    ncpwd_number: meta.ncpwd_number || '',
    sig: meta.sig || 'None',
    is_diaspora: Boolean(meta.is_diaspora),
    diaspora_country: meta.diaspora_country || '',
    diaspora_city: meta.diaspora_city || '',
    membership_status: meta.membership_status || 'Active',
    resigned_at: meta.resigned_at || null,
    resign_reason: meta.resign_reason || null,
    consent_log: meta.consent_log || {
      agreed: Boolean(row?.consent_agreed),
      timestamp: row?.created_at || '',
      version: 'PPM1-v1',
      method: 'digital_form_ppm1',
    },
    audit_history: meta.audit_history || [],
    notes: meta.notes || '',
  };
}

export function maskIdNumber(id: string | null | undefined): string {
  const s = (id || '').trim();
  if (!s) return '—';
  if (s.length <= 4) return '****';
  return `${s.slice(0, 2)}${'*'.repeat(Math.max(2, s.length - 4))}${s.slice(-2)}`;
}

export function maskPhone(phone: string | null | undefined): string {
  const s = (phone || '').trim();
  if (!s) return '—';
  if (s.length <= 5) return '***';
  return `${s.slice(0, 4)}${'*'.repeat(Math.max(3, s.length - 7))}${s.slice(-3)}`;
}

export function maskEmail(email: string | null | undefined): string {
  const s = (email || '').trim();
  if (!s || !s.includes('@')) return s ? '***' : '—';
  const [local, domain] = s.split('@');
  const maskedLocal = local.length <= 2 ? `${local[0] || '*'}*` : `${local.slice(0, 2)}${'*'.repeat(Math.min(5, local.length - 2))}`;
  return `${maskedLocal}@${domain}`;
}

export function maskNcpwd(ncpwd: string | null | undefined): string {
  const s = (ncpwd || '').trim();
  if (!s) return '';
  if (s.length <= 4) return '****';
  return `${s.slice(0, 4)}***${s.slice(-2)}`;
}
