"use client";

import { useState, useEffect, useMemo } from 'react';
import {
  DIASPORA_COUNTRIES,
  ETHNICITIES,
  KENYA_COUNTIES,
  RELIGIONS,
  SPECIAL_INTEREST_GROUPS,
  getConstituenciesByCounty,
  getMaxDobForAdult,
  getWardsByConstituency,
} from '@/lib/registrationData';

interface AdminSessionInfo {
  role: 'super_admin' | 'admin' | 'registration_clerk';
  label: string;
  permissions: {
    canExportUnmasked: boolean;
    canRevealPII: boolean;
    canDeleteOrArchive: boolean;
    canApproveDocRequests: boolean;
    canManageGovernance: boolean;
    canAddMember: boolean;
    canManageMediaAndInquiries: boolean;
  };
}

interface MaskedMember {
  id: number;
  name: string;
  surname: string;
  other_names: string;
  id_number_masked: string;
  dob: string;
  sex: string;
  ethnicity: string;
  disability_status: string;
  religion: string;
  sig: string;
  is_diaspora: boolean;
  diaspora_country: string;
  diaspora_city: string;
  phone_masked: string;
  email_masked: string;
  county: string;
  constituency: string;
  ward: string;
  category: string;
  membership_status: string;
  consent_agreed: boolean;
  consent_timestamp: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [sessionInfo, setSessionInfo] = useState<AdminSessionInfo | null>(null);
  const [roleInput, setRoleInput] = useState<'super_admin' | 'admin' | 'registration_clerk'>('super_admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [members, setMembers] = useState<MaskedMember[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [docRequests, setDocRequests] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);

  // Register Authorized Admin User state
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'registration_clerk'>('admin');
  const [createdAdminInfo, setCreatedAdminInfo] = useState<{ name: string; email: string; role: string; generatedPassword: string } | null>(null);

  // Merged Media & Device Upload state
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaType, setMediaType] = useState('picture');
  const [mediaDesc, setMediaDesc] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUploading, setMediaUploading] = useState(false);
  const [mediaMsg, setMediaMsg] = useState('');

  const [revealedMap, setRevealedMap] = useState<Record<number, { id_number: string; phone: string; email: string; ncpwd_number: string }>>({});

  const [activeTab, setActiveTab] = useState<
    'members' | 'contacts' | 'volunteers' | 'doc_requests' | 'audit_logs' | 'governance' | 'media' | 'add_member'
  >('members');

  const [searchTerm, setSearchTerm] = useState('');
  const [countyFilter, setCountyFilter] = useState('');

  // Add member controlled state
  const [addSurname, setAddSurname] = useState('');
  const [addOtherNames, setAddOtherNames] = useState('');
  const [addIdNumber, setAddIdNumber] = useState('');
  const [addDob, setAddDob] = useState('');
  const [addSex, setAddSex] = useState('');
  const [addEthnicity, setAddEthnicity] = useState('');
  const [addReligion, setAddReligion] = useState('');
  const [addDisability, setAddDisability] = useState<'No' | 'Yes'>('No');
  const [addNcpwd, setAddNcpwd] = useState('');
  const [addSig, setAddSig] = useState('None');
  const [addDiaspora, setAddDiaspora] = useState(false);
  const [addCountry, setAddCountry] = useState('');
  const [addCity, setAddCity] = useState('');
  const [addCounty, setAddCounty] = useState('');
  const [addConstituency, setAddConstituency] = useState('');
  const [addWard, setAddWard] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addCategory, setAddCategory] = useState('Ordinary Membership');
  const [addPassword, setAddPassword] = useState('SDPMember2026!');
  const [addStatus, setAddStatus] = useState('');
  const [addError, setAddError] = useState('');

  const addConstituencies = useMemo(() => getConstituenciesByCounty(addCounty), [addCounty]);
  const addWards = useMemo(() => getWardsByConstituency(addCounty, addConstituency), [addCounty, addConstituency]);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/admin/data', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setSessionInfo(data.session || null);
        setMembers(data.members || []);
        setContacts(data.contacts || []);
        setVolunteers(data.volunteers || []);
        setMedia(data.media || []);
        setDocRequests(data.docRequests || []);
        setAuditLogs(data.auditLogs || []);
        setAdminUsers(data.adminUsers || []);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch {
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: roleInput, password }),
        credentials: 'include',
      });

      if (response.ok) {
        window.location.reload();
        return;
      } else {
        const errData = await response.json();
        setError(errData.error || 'Invalid credentials');
      }
    } catch {
      setError('An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setIsAuthenticated(false);
    setSessionInfo(null);
    setMembers([]);
    setRevealedMap({});
  };

  const handleRevealMember = async (memberId: number) => {
    if (revealedMap[memberId]) {
      setRevealedMap((prev) => {
        const copy = { ...prev };
        delete copy[memberId];
        return copy;
      });
      return;
    }

    try {
      const res = await fetch('/api/admin/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reveal_member', member_id: memberId }),
      });
      const data = await res.json();
      if (res.ok && data.unmasked) {
        setRevealedMap((prev) => ({ ...prev, [memberId]: data.unmasked }));
        fetchData();
      } else {
        alert(data.error || 'Unauthorized to reveal PII.');
      }
    } catch {
      alert('Failed to reveal record.');
    }
  };

  const handleDocDecision = async (requestId: number, decision: 'approve' | 'decline') => {
    try {
      const res = await fetch('/api/admin/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'review_doc_request', request_id: requestId, decision }),
      });
      if (res.ok) {
        fetchData();
      } else {
        const err = await res.json();
        alert(err.error || 'Action failed');
      }
    } catch {
      alert('Network error');
    }
  };

  const handleDeleteRecord = async (table: 'members' | 'contacts' | 'volunteers', id: number, label: string) => {
    if (!window.confirm(`Delete ${table} record "${label}"? (It will be archived so you can retrieve it later.)`)) return;
    const res = await fetch('/api/admin/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_record', table, id }),
    });
    if (res.ok) fetchData();
    else {
      const d = await res.json();
      alert(d.error || 'Delete failed');
    }
  };

  const handleClearTable = async (table: 'members' | 'contacts' | 'volunteers') => {
    if (!window.confirm(`Delete ALL ${table} records? (They will be archived so you can retrieve them later.)`)) return;
    const res = await fetch('/api/admin/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'clear_table', table }),
    });
    if (res.ok) fetchData();
    else {
      const d = await res.json();
      alert(d.error || 'Clear failed');
    }
  };

  const handleRestoreArchive = async (table: 'members' | 'contacts' | 'volunteers') => {
    const res = await fetch('/api/admin/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore_archive', table }),
    });
    const d = await res.json();
    if (res.ok) {
      alert(`Restored ${d.restored} archived ${table} record(s).`);
      fetchData();
    } else {
      alert(d.error || 'No archived records found.');
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatedAdminInfo(null);
    const res = await fetch('/api/admin/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_admin_user',
        name: newAdminName,
        email: newAdminEmail,
        role: newAdminRole,
      }),
    });
    const d = await res.json();
    if (res.ok && d.user) {
      setCreatedAdminInfo(d.user);
      setNewAdminName('');
      setNewAdminEmail('');
      fetchData();
    } else {
      alert(d.error || 'Failed to register admin user.');
    }
  };

  const handleMergedMediaUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile) {
      setMediaMsg('⚠️ Please select an image file from your device.');
      return;
    }
    if (mediaFile.size > 4.2 * 1024 * 1024) {
      setMediaMsg('⚠️ File is larger than 4.2 MB (Vercel upload limit). Please resize/compress the image and try again.');
      return;
    }
    setMediaUploading(true);
    setMediaMsg('⏳ Uploading image from device...');
    try {
      const fd = new FormData();
      fd.append('files', mediaFile);
      const upRes = await fetch('/api/upload', { method: 'POST', body: fd });
      const rawText = await upRes.text();
      let upData: any = {};
      try {
        upData = JSON.parse(rawText);
      } catch {
        throw new Error(`Upload error (${upRes.status}): ${rawText.slice(0, 120)}`);
      }
      if (!upRes.ok || !upData.files?.[0]) {
        throw new Error(upData.error || `Upload failed (${upRes.status})`);
      }
      const imageUrl = upData.files[0];
      const saveRes = await fetch('/api/admin/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'media',
          data: { title: mediaTitle, media_type: mediaType, image_url: imageUrl, description: mediaDesc },
        }),
      });
      if (!saveRes.ok) throw new Error('Failed to publish media to gallery.');
      setMediaMsg('✅ Media uploaded and published to the main website (/media)!');
      setMediaTitle('');
      setMediaDesc('');
      setMediaFile(null);
      fetchData();
    } catch (err: any) {
      setMediaMsg(`⚠️ ${err.message || 'Upload error'}`);
    } finally {
      setMediaUploading(false);
    }
  };

  const handleDeleteSingle = async (table: 'contacts' | 'volunteers' | 'media', id: number, name: string) => {
    if (!window.confirm(`Delete ${table} entry "${name}"?`)) return;
    try {
      const res = await fetch('/api/admin/data', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table, id }),
        credentials: 'include',
      });
      if (res.ok) fetchData();
      else {
        const d = await res.json();
        alert(d.error || 'Delete failed');
      }
    } catch {
      alert('Error deleting entry');
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddStatus('Validating & registering...');
    setAddError('');

    try {
      const response = await fetch('/api/membership', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: addCategory,
          surname: addSurname,
          other_names: addOtherNames,
          id_number: addIdNumber,
          dob: addDob,
          sex: addSex,
          ethnicity: addEthnicity,
          religion: addReligion,
          disability_status: addDisability,
          ncpwd_number: addNcpwd,
          sig: addSig,
          is_diaspora: addDiaspora,
          diaspora_country: addCountry,
          diaspora_city: addCity,
          county: addDiaspora ? (addCounty || 'Diaspora') : addCounty,
          constituency: addDiaspora ? addCountry : addConstituency,
          ward: addDiaspora ? addCity : addWard,
          phone: addPhone,
          email: addEmail,
          password: addPassword,
          consent_agreed: true,
        }),
      });
      const resData = await response.json();
      if (response.ok) {
        setAddStatus('✅ Member registered and consent logged!');
        setAddSurname('');
        setAddOtherNames('');
        setAddIdNumber('');
        setAddDob('');
        setAddPhone('');
        setAddEmail('');
        fetchData();
      } else {
        setAddError(resData.error || 'Failed to register member.');
        setAddStatus('');
      }
    } catch {
      setAddError('Network error.');
      setAddStatus('');
    }
  };

  const exportToCSV = (type: 'members' | 'contacts', format: 'csv' | 'json' = 'csv') => {
    if (type === 'members') {
      window.location.href = format === 'json' ? '/api/admin/download?format=json' : '/api/admin/report';
      return;
    }
    const headers = ['ID', 'Name', 'Email', 'Subject', 'Message', 'Date'];
    const rows = contacts.map((c) => [
      c.id,
      c.name,
      c.email,
      c.subject,
      String(c.message || '').replace(/"/g, '""'),
      new Date(c.created_at).toLocaleString(),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sdp_kenya_contacts_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredMembers = members.filter((m) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (m.name || '').toLowerCase().includes(q) ||
      (m.id_number_masked || '').toLowerCase().includes(q) ||
      (m.county || '').toLowerCase().includes(q) ||
      (m.sig || '').toLowerCase().includes(q);
    const matchesCounty = countyFilter ? (m.county || '').toLowerCase() === countyFilter.toLowerCase() : true;
    return matchesSearch && matchesCounty;
  });

  const filteredContacts = contacts.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.subject || '').toLowerCase().includes(q) ||
      (c.message || '').toLowerCase().includes(q)
    );
  });

  const filteredVolunteers = volunteers.filter((v) => {
    const q = searchTerm.toLowerCase();
    return (
      (v.name || '').toLowerCase().includes(q) ||
      (v.county || '').toLowerCase().includes(q) ||
      (v.skills || '').toLowerCase().includes(q)
    );
  });

  const counties = Array.from(new Set(members.map((m) => m.county).filter(Boolean)));
  const activeCount = members.filter((m) => m.membership_status !== 'Resigned').length;

  if (isAuthenticated === null) {
    return (
      <div className="container content-padding text-center">
        <p className="lead">Loading role-based security checks...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="content-padding flex items-center justify-center" style={{ minHeight: '72vh' }}>
        <div className="container" style={{ maxWidth: '500px' }}>
          <div className="manifesto-details bg-surface text-center" style={{ padding: '40px 32px', borderRadius: '16px' }}>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '10px' }}>
              Admin <span className="highlight-magenta animated-accent">Portal (RBAC)</span>
            </h1>
            <p style={{ marginBottom: '22px', color: 'rgba(255,255,255,0.9)', fontSize: '0.92rem' }}>
              Select your authorized backend role and enter your security credentials.
            </p>

            <form onSubmit={handleLogin} className="contact-form">
              <select
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value as any)}
                aria-label="Admin Role"
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', marginBottom: '14px', fontWeight: 600 }}
              >
                <option value="super_admin">Super Admin (Custodian / Sec-Gen — Full Export &amp; Audit)</option>
                <option value="admin">Standard Admin (Masked Register, Inquiries &amp; Media)</option>
                <option value="registration_clerk">Registration Clerk (Intake &amp; Masked Roster Only)</option>
              </select>

              <div style={{ position: 'relative', width: '100%', marginBottom: '16px' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Role Security Password"
                  required
                  style={{ width: '100%', padding: '14px 48px 14px 16px', fontSize: '1rem', borderRadius: '10px', fontWeight: 600 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                  aria-label="Toggle Password Visibility"
                >
                  {showPassword ? '👁️' : '🔒'}
                </button>
              </div>

              {error && (
                <div style={{ background: 'rgba(255,235,59,0.15)', border: '1px solid rgba(255,235,59,0.4)', borderRadius: '8px', padding: '10px', marginBottom: '15px' }}>
                  <p style={{ color: '#ffeb3b', fontSize: '0.9rem', margin: 0, fontWeight: 600 }}>⚠️ {error}</p>
                </div>
              )}

              <button type="submit" className="cta-button" style={{ width: '100%', padding: '14px', fontSize: '1rem' }} disabled={loading}>
                {loading ? '⏳ Authenticating...' : '🔐 Access Role Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  const perms = sessionInfo?.permissions;

  return (
    <section className="content-padding">
      <div className="container">
        {/* Header Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1>Admin <span className="animated-accent">Dashboard</span></h1>
            <p style={{ margin: 0 }}>
              Signed in as: <strong style={{ color: '#ffeb3b' }}>{sessionInfo?.label || 'Super Admin'}</strong> · PII Masked On-Screen
            </p>
          </div>
          <button onClick={handleLogout} className="cta-button" style={{ background: 'linear-gradient(135deg, #444, #222)', boxShadow: 'none', padding: '10px 20px' }}>
            🚪 Secure Logout
          </button>
        </div>

        {/* Stats */}
        <div className="pillars-grid" style={{ marginTop: '30px' }}>
          <div className="pillar-card text-center">
            <span className="stat-number">{activeCount}</span>
            <span className="stat-label">Active Members ({members.length} total)</span>
          </div>
          <div className="pillar-card text-center">
            <span className="stat-number">{docRequests.length}</span>
            <span className="stat-label">Document Requests</span>
          </div>
          <div className="pillar-card text-center">
            <span className="stat-number">{auditLogs.length}</span>
            <span className="stat-label">Consent &amp; Audit Events</span>
          </div>
          <div className="pillar-card text-center">
            <span className="stat-number">{counties.length}</span>
            <span className="stat-label">Counties / Diaspora</span>
          </div>
        </div>

        {/* Search & County Filter */}
        <div className="bg-surface" style={{ padding: '20px', borderRadius: '12px', marginTop: '24px' }}>
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter records by name, county, SIG, or masked ID..."
              style={{ flex: 1, minWidth: '240px', padding: '11px 14px', borderRadius: '8px' }}
            />
            {activeTab === 'members' && counties.length > 0 && (
              <select value={countyFilter} onChange={(e) => setCountyFilter(e.target.value)} style={{ width: '220px', padding: '11px 14px', borderRadius: '8px' }}>
                <option value="">All Counties / Diaspora</option>
                {counties.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '24px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '10px', flexWrap: 'wrap' }}>
          {[
            { id: 'members', label: `Recruits (${filteredMembers.length})` },
            { id: 'doc_requests', label: `Doc Requests (${docRequests.length})` },
            { id: 'audit_logs', label: `Consent & Audit (${auditLogs.length})` },
            { id: 'governance', label: `IT & Dev Governance` },
            { id: 'contacts', label: `Inquiries (${filteredContacts.length})` },
            { id: 'volunteers', label: `Volunteers (${filteredVolunteers.length})` },
            { id: 'media', label: `📤 Media & Upload (${media.length})` },
            { id: 'add_member', label: `+ Add Member` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.86rem',
                background: activeTab === tab.id ? 'rgba(255, 0, 144, 0.22)' : 'transparent',
                color: activeTab === tab.id ? '#ffeb3b' : 'rgba(255,255,255,0.8)',
                border: activeTab === tab.id ? '1px solid #ff0090' : '1px solid transparent',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '24px' }}>
          {/* MEMBERS TAB (MASKED ON SCREEN, UNMASKED EXPORT FOR SUPER ADMIN) */}
          {activeTab === 'members' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Membership Register (Privacy-Masked On Screen)</h2>
                  <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)', margin: '4px 0 0' }}>
                    ID numbers, phone numbers, and emails are masked on screen. Direct member deletion is disabled to preserve statutory audit compliance.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {perms?.canExportUnmasked ? (
                    <>
                      <button onClick={() => exportToCSV('members', 'csv')} className="cta-button" style={{ fontSize: '0.84rem', padding: '8px 16px' }}>
                        📥 Export Unmasked PPM1 CSV
                      </button>
                      <button onClick={() => exportToCSV('members', 'json')} className="cta-button" style={{ fontSize: '0.84rem', padding: '8px 16px', background: '#0077aa' }}>
                        📥 Export Unmasked JSON
                      </button>
                    </>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: '#ffeb3b', padding: '8px 12px', background: 'rgba(255,235,59,0.1)', borderRadius: '8px' }}>
                      🔒 Unmasked Bulk Export restricted to Super Admin
                    </span>
                  )}
                  {perms?.canDeleteOrArchive && (
                    <>
                      <button onClick={() => handleClearTable('members')} style={{ background: '#d9534f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                        🗑️ Delete All
                      </button>
                      <button onClick={() => handleRestoreArchive('members')} style={{ background: '#3cd070', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                        ♻️ Retrieve Old Data
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-magenta)', textAlign: 'left' }}>
                      <th style={{ padding: '10px' }}>Member (Surname / Other)</th>
                      <th style={{ padding: '10px' }}>Masked ID &amp; Contact</th>
                      <th style={{ padding: '10px' }}>Demographics &amp; SIG</th>
                      <th style={{ padding: '10px' }}>Location / Diaspora</th>
                      <th style={{ padding: '10px' }}>Status &amp; Consent</th>
                      <th style={{ padding: '10px' }}>Privacy Control</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((m) => {
                      const rev = revealedMap[m.id];
                      return (
                        <tr key={m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                          <td style={{ padding: '10px', fontWeight: 700 }}>
                            <div>{m.surname} {m.other_names}</div>
                            <div style={{ fontSize: '0.78rem', color: '#3bd8f7' }}>{m.category}</div>
                          </td>
                          <td style={{ padding: '10px', fontSize: '0.86rem' }}>
                            <div>ID: <strong>{rev ? rev.id_number : m.id_number_masked}</strong></div>
                            <div>Tel: {rev ? rev.phone : m.phone_masked}</div>
                            <div>Email: {rev ? rev.email : m.email_masked}</div>
                          </td>
                          <td style={{ padding: '10px', fontSize: '0.85rem' }}>
                            <div>{m.sex} | {m.dob || '—'}</div>
                            <div>{m.ethnicity || '—'} · {m.religion || '—'}</div>
                            <div style={{ color: '#ffeb3b' }}>SIG: {m.sig || 'None'} · PWD: {rev && rev.ncpwd_number ? `Yes (${rev.ncpwd_number})` : m.disability_status}</div>
                          </td>
                          <td style={{ padding: '10px', fontSize: '0.85rem' }}>
                            {m.is_diaspora ? (
                              <div>🌍 Diaspora: {m.diaspora_city}, {m.diaspora_country}</div>
                            ) : (
                              <>
                                <div>{m.county}</div>
                                <div style={{ color: 'rgba(255,255,255,0.7)' }}>{m.constituency} · {m.ward}</div>
                              </>
                            )}
                          </td>
                          <td style={{ padding: '10px', fontSize: '0.82rem' }}>
                            <span style={{ color: m.membership_status === 'Resigned' ? '#ffeb3b' : '#3cd070', fontWeight: 800 }}>
                              {m.membership_status || 'Active'}
                            </span>
                            <div style={{ color: 'rgba(255,255,255,0.68)' }}>
                              Consent: {m.consent_timestamp ? new Date(m.consent_timestamp).toLocaleDateString() : 'Logged'}
                            </div>
                          </td>
                          <td style={{ padding: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            {perms?.canRevealPII ? (
                              <button
                                type="button"
                                onClick={() => handleRevealMember(m.id)}
                                style={{
                                  background: rev ? '#444' : '#0077aa',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '5px 10px',
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                {rev ? '🙈 Hide PII' : '👁️ Audited Reveal'}
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.6)' }}>Masked</span>
                            )}
                            {perms?.canDeleteOrArchive && (
                              <button
                                type="button"
                                onClick={() => handleDeleteRecord('members', m.id, m.name)}
                                style={{ background: '#d9534f', color: '#fff', border: 'none', borderRadius: '6px', padding: '5px 8px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                              >
                                🗑️
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DOCUMENT REQUESTS TAB */}
          {activeTab === 'doc_requests' && (
            <div className="bg-surface" style={{ padding: '24px', borderRadius: '14px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Full Document Access Requests</h2>
              <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)', marginBottom: '18px' }}>
                Because full party documents (Constitution, Nomination Rules, Ideology Statement) are not openly downloadable, external and member requests appear here for Super Admin review.
              </p>
              {docRequests.length === 0 ? (
                <p style={{ color: 'rgba(255,255,255,0.65)' }}>No full document access requests submitted yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {docRequests.map((req) => (
                    <div key={req.id} style={{ background: 'rgba(0,0,0,0.4)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.18)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                        <strong style={{ color: '#ffeb3b' }}>{req.document_title}</strong>
                        <span style={{ color: '#3bd8f7', fontWeight: 700, fontSize: '0.82rem' }}>{req.status || 'Pending Review'}</span>
                      </div>
                      <p style={{ fontSize: '0.88rem', margin: '6px 0' }}>
                        Requester: <strong>{req.requester_name}</strong> ({req.requester_email}) · Member ID: {req.member_id_number || 'N/A'}
                      </p>
                      <p style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.85)', margin: '0 0 10px' }}>Purpose: {req.purpose}</p>
                      {perms?.canApproveDocRequests && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => handleDocDecision(req.id, 'approve')} className="cta-button" style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#3cd070', color: '#000' }}>
                            ✅ Approve Release
                          </button>
                          <button onClick={() => handleDocDecision(req.id, 'decline')} className="cta-button" style={{ padding: '6px 12px', fontSize: '0.8rem', background: '#d9534f' }}>
                            ✕ Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CONSENT & AUDIT LOGS TAB */}
          {activeTab === 'audit_logs' && (
            <div className="bg-surface" style={{ padding: '24px', borderRadius: '14px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Consent &amp; Compliance Audit Log</h2>
              <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)', marginBottom: '18px' }}>
                Immutable timestamped record of member registration consents, OTP-verified edits, formal resignations, PII reveals, and unmasked exports.
              </p>
              <div style={{ display: 'grid', gap: '10px' }}>
                {auditLogs.map((log, i) => (
                  <div key={log.id || i} style={{ background: 'rgba(0,0,0,0.4)', padding: '12px 16px', borderRadius: '8px', borderLeft: '3px solid #3cd070', fontSize: '0.86rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <strong style={{ color: '#ffeb3b' }}>{log.action}</strong>
                      <span style={{ color: 'rgba(255,255,255,0.7)' }}>{new Date(log.timestamp || log.created_at).toLocaleString()}</span>
                    </div>
                    <div style={{ marginTop: '4px', color: 'rgba(255,255,255,0.88)' }}>
                      {log.member_name ? `${log.member_name} (${log.id_number_masked || ''}) · ` : ''}
                      {log.method ? `Method: ${log.method} · ` : ''}
                      {log.details || log.statement || (log.role ? `Role: ${log.role}` : '')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* IT & DEVELOPER GOVERNANCE CONTRACT FRAMEWORK TAB */}
          {activeTab === 'governance' && (
            <div className="bg-surface" style={{ padding: '28px', borderRadius: '14px' }}>
              <h2 style={{ color: '#ffeb3b', marginBottom: '10px' }}>
                🛡️ Developer &amp; IT Personnel Governance, Contract &amp; Handover Framework
              </h2>
              <p style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.9)', lineHeight: 1.65, marginBottom: '20px' }}>
                Formal technical governance framework protecting the Social Democratic Party of Kenya (SDP) against unauthorized system changes, data leakage, or loss of administrative control upon development handover.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginBottom: '24px' }}>
                <div style={{ background: 'rgba(0,0,0,0.4)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(59,216,247,0.3)' }}>
                  <h3 style={{ color: '#3bd8f7', fontSize: '1.05rem', marginBottom: '10px' }}>1. Role-Based Access Control (RBAC) Matrix</h3>
                  <ul className="action-points" style={{ marginTop: 0, paddingLeft: '16px', fontSize: '0.86rem' }}>
                    <li><strong>Super Admin (Sec-Gen / Authorized Custodian):</strong> Full audit log access, unmasked PPM1 CSV/JSON exports, audited PII reveal, document release approval, and credential rotation control.</li>
                    <li><strong>Standard Secretariat Admin:</strong> View masked member roster, manage inquiries, volunteers, media gallery, and register members. Cannot bulk-export unmasked PII or delete statutory records.</li>
                    <li><strong>Registration Clerk:</strong> Assisted member intake and masked roster verification only.</li>
                  </ul>
                </div>

                <div style={{ background: 'rgba(0,0,0,0.4)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,0,144,0.35)' }}>
                  <h3 style={{ color: '#ff69b4', fontSize: '1.05rem', marginBottom: '10px' }}>2. Developer Contract &amp; IP Ownership Terms</h3>
                  <ul className="action-points" style={{ marginTop: 0, paddingLeft: '16px', fontSize: '0.86rem' }}>
                    <li><strong>100% Party Ownership:</strong> Source code, Git repositories, domain DNS (`sdpkenya.co.ke`), Supabase database, and hosting accounts remain the exclusive property of SDP Kenya.</li>
                    <li><strong>Confidentiality &amp; DPA Compliance:</strong> Developers and ICT contractors sign a Non-Disclosure &amp; Data Protection Undertaking prohibiting retention or copying of member PII.</li>
                    <li><strong>No Backdoors / Unauthorized Changes:</strong> All production deployments require Secretariat change-control approval and dual-custody code review.</li>
                  </ul>
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.45)', padding: '22px', borderRadius: '12px', border: '1px solid rgba(60,208,112,0.35)', marginBottom: '24px' }}>
                <h3 style={{ color: '#3cd070', fontSize: '1.05rem', marginBottom: '10px' }}>3. Mandatory Handover &amp; Post-Development Revocation Checklist</h3>
                <ol style={{ paddingLeft: '20px', fontSize: '0.88rem', lineHeight: 1.75, color: 'rgba(255,255,255,0.9)' }}>
                  <li>Transfer primary Organization Owner ownership of GitHub repository, Vercel project, and Supabase project to official SDP Kenya accounts (`sdpkenya@gmail.com`).</li>
                  <li>Rotate all sensitive environment secrets (`SUPER_ADMIN_PASSWORD`, `ADMIN_STANDARD_PASSWORD`, `CLERK_PASSWORD`, `ADMIN_SESSION_SECRET`, `OTP_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `EMAIL_PASSWORD`) immediately upon handover sign-off.</li>
                  <li>Revoke temporary contractor SSH/deploy tokens and verify no personal developer email remains in recovery settings.</li>
                  <li>Sign formal Handover Certificate between Lead Developer and SDP Secretary-General / Executive Director at Lwande Apartment, Room 52, Kakamega.</li>
                </ol>
              </div>

              {perms?.canManageGovernance && (
                <div style={{ background: 'rgba(0,0,0,0.45)', padding: '22px', borderRadius: '12px', border: '1px solid #ff0090' }}>
                  <h3 style={{ color: '#ffeb3b', fontSize: '1.05rem', marginBottom: '8px' }}>
                    4. Register Authorized Backend Users (Auto-Generated Passwords)
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', marginBottom: '14px' }}>
                    Register the other two authorized backend roles (Standard Admin or Registration Clerk). The system automatically generates a secure password they can use immediately on the Admin Login screen.
                  </p>
                  <form onSubmit={handleCreateAdminUser} className="contact-form">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input placeholder="Official Full Name *" value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} required />
                      <input type="email" placeholder="Official Email *" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} required />
                      <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value as any)}>
                        <option value="admin">Standard Secretariat Admin</option>
                        <option value="registration_clerk">Registration Clerk</option>
                      </select>
                    </div>
                    <button type="submit" className="cta-button" style={{ padding: '10px 20px', fontSize: '0.88rem' }}>
                      🔑 Register User &amp; Auto-Generate Password
                    </button>
                  </form>
                  {createdAdminInfo && (
                    <div style={{ marginTop: '14px', padding: '14px', background: 'rgba(60,208,112,0.15)', border: '1px solid #3cd070', borderRadius: '10px' }}>
                      <p style={{ margin: 0, fontWeight: 700, color: '#3cd070' }}>
                        ✅ Registered {createdAdminInfo.name} ({createdAdminInfo.role})
                      </p>
                      <p style={{ margin: '6px 0 0', fontSize: '0.92rem', color: '#ffeb3b' }}>
                        Auto-Generated Login Password: <code>{createdAdminInfo.generatedPassword}</code> (Share securely with the user)
                      </p>
                    </div>
                  )}
                  {adminUsers.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                      <strong style={{ fontSize: '0.85rem', color: '#3bd8f7' }}>Registered Authorized Users ({adminUsers.length}):</strong>
                      <ul style={{ marginTop: '6px', paddingLeft: '18px', fontSize: '0.84rem' }}>
                        {adminUsers.map((u) => (
                          <li key={u.id}>{u.name} ({u.email}) — Role: <strong>{u.role}</strong></li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* INQUIRIES TAB */}
          {activeTab === 'contacts' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ fontSize: '1.2rem' }}>Contact Inquiries ({filteredContacts.length})</h2>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button onClick={() => exportToCSV('contacts')} className="cta-button" style={{ fontSize: '0.85rem', padding: '8px 16px' }}>
                    📥 Export Inquiries CSV
                  </button>
                  {perms?.canDeleteOrArchive && (
                    <>
                      <button onClick={() => handleClearTable('contacts')} style={{ background: '#d9534f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                        🗑️ Delete All
                      </button>
                      <button onClick={() => handleRestoreArchive('contacts')} style={{ background: '#3cd070', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                        ♻️ Retrieve Old Data
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-teal)', textAlign: 'left' }}>
                      <th style={{ padding: '10px' }}>Name</th>
                      <th style={{ padding: '10px' }}>Email</th>
                      <th style={{ padding: '10px' }}>Subject</th>
                      <th style={{ padding: '10px' }}>Message</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      {perms?.canDeleteOrArchive && <th style={{ padding: '10px' }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((c) => (
                      <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <td style={{ padding: '10px', fontWeight: 600 }}>{c.name}</td>
                        <td style={{ padding: '10px' }}>{c.email}</td>
                        <td style={{ padding: '10px' }}>{c.subject}</td>
                        <td style={{ padding: '10px', maxWidth: '280px' }}>{c.message}</td>
                        <td style={{ padding: '10px' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                        {perms?.canDeleteOrArchive && (
                          <td style={{ padding: '10px' }}>
                            <button onClick={() => handleDeleteSingle('contacts', c.id, c.name)} style={{ background: '#d9534f', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VOLUNTEERS TAB */}
          {activeTab === 'volunteers' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ fontSize: '1.2rem' }}>Volunteers ({filteredVolunteers.length})</h2>
                {perms?.canDeleteOrArchive && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button onClick={() => handleClearTable('volunteers')} style={{ background: '#d9534f', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                      🗑️ Delete All
                    </button>
                    <button onClick={() => handleRestoreArchive('volunteers')} style={{ background: '#3cd070', color: '#000', border: 'none', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                      ♻️ Retrieve Old Data
                    </button>
                  </div>
                )}
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #ffa500', textAlign: 'left' }}>
                      <th style={{ padding: '10px' }}>Name</th>
                      <th style={{ padding: '10px' }}>Contact</th>
                      <th style={{ padding: '10px' }}>Skills &amp; Constituency</th>
                      <th style={{ padding: '10px' }}>County</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      {perms?.canDeleteOrArchive && <th style={{ padding: '10px' }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVolunteers.map((v) => (
                      <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <td style={{ padding: '10px', fontWeight: 600 }}>{v.name}</td>
                        <td style={{ padding: '10px' }}>{v.phone} · {v.email}</td>
                        <td style={{ padding: '10px' }}>{v.skills} ({v.availability})</td>
                        <td style={{ padding: '10px' }}>{v.county}</td>
                        <td style={{ padding: '10px' }}>{new Date(v.created_at).toLocaleDateString()}</td>
                        {perms?.canDeleteOrArchive && (
                          <td style={{ padding: '10px' }}>
                            <button onClick={() => handleDeleteRecord('volunteers', v.id, v.name)} style={{ background: '#d9534f', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MERGED MEDIA & DIRECT DEVICE UPLOAD TAB */}
          {activeTab === 'media' && (
            <div>
              {perms?.canManageMediaAndInquiries && (
                <form onSubmit={handleMergedMediaUpload} className="contact-form" style={{ marginBottom: '24px', background: 'rgba(0,0,0,0.35)', padding: '22px', borderRadius: '12px', border: '1px solid #9c27b0' }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: '10px', color: '#ffeb3b' }}>
                    📤 Upload Media Directly from Device (Published Live to /media)
                  </h3>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <input type="text" placeholder="Title / Caption *" value={mediaTitle} onChange={(e) => setMediaTitle(e.target.value)} required style={{ flex: 1, minWidth: '200px' }} />
                    <select value={mediaType} onChange={(e) => setMediaType(e.target.value)} required style={{ flex: 1, minWidth: '180px' }}>
                      <option value="picture">Picture / Event Photo</option>
                      <option value="merchandise">Merchandise</option>
                      <option value="advertisement">Advertisement</option>
                      <option value="document">Official Document (PDF/DOC/DOCX)</option>
                    </select>
                  </div>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg,.pdf,.doc,.docx,.txt"
                    onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                    required
                    style={{ width: '100%', marginBottom: '12px', padding: '10px', background: '#fff', color: '#000', borderRadius: '8px' }}
                  />
                  <textarea placeholder="Description (optional)" value={mediaDesc} onChange={(e) => setMediaDesc(e.target.value)} rows={2} style={{ width: '100%', marginBottom: '12px' }} />
                  <button type="submit" disabled={mediaUploading} className="cta-button" style={{ background: '#9c27b0' }}>
                    {mediaUploading ? '⏳ Uploading...' : '📤 Upload & Publish to Main Website'}
                  </button>
                  {mediaMsg && <p style={{ marginTop: '10px', fontWeight: 700, color: mediaMsg.startsWith('✅') ? '#3cd070' : '#ffeb3b' }}>{mediaMsg}</p>}
                </form>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {media.map((item) => (
                  <div key={item.id} className="bg-surface" style={{ padding: '14px', borderRadius: '10px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '6px' }} />
                    <p style={{ fontWeight: 700, marginTop: '8px', marginBottom: '4px' }}>{item.title}</p>
                    {perms?.canDeleteOrArchive && (
                      <button onClick={() => handleDeleteSingle('media', item.id, item.title)} style={{ background: '#d9534f', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '0.78rem', cursor: 'pointer' }}>
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADD MEMBER TAB (FULL VALIDATED FORM PPM1) */}
          {activeTab === 'add_member' && (
            <div className="bg-surface" style={{ padding: '26px', borderRadius: '14px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '14px' }}>Assisted Form PPM1 Member Registration</h2>
              {addStatus && <p style={{ color: '#3cd070', fontWeight: 700, marginBottom: '12px' }}>{addStatus}</p>}
              {addError && <p style={{ color: '#ffeb3b', fontWeight: 700, marginBottom: '12px' }}>⚠️ {addError}</p>}

              <form onSubmit={handleAddMember} className="contact-form">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select value={addCategory} onChange={(e) => setAddCategory(e.target.value)} required>
                    <option value="Ordinary Membership">Ordinary Membership</option>
                    <option value="Bronze Membership">Bronze Membership</option>
                    <option value="Silver Membership">Silver Membership</option>
                    <option value="Gold Membership">Gold Membership</option>
                    <option value="Platinum Membership">Platinum Membership</option>
                    <option value="Affiliate Membership">Affiliate Membership</option>
                  </select>
                  <input placeholder="Surname *" value={addSurname} onChange={(e) => setAddSurname(e.target.value)} required />
                  <input placeholder="Other Names *" value={addOtherNames} onChange={(e) => setAddOtherNames(e.target.value)} required />
                  <input
                    placeholder="National ID (Digits Only) *"
                    maxLength={10}
                    value={addIdNumber}
                    onChange={(e) => setAddIdNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                  />
                  <input type="date" max={getMaxDobForAdult()} value={addDob} onChange={(e) => setAddDob(e.target.value)} required />
                  <select value={addSex} onChange={(e) => { setAddSex(e.target.value); if (e.target.value === 'Male' && addSig === 'Women') setAddSig('None'); }} required>
                    <option value="">Select Sex *</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <select value={addEthnicity} onChange={(e) => setAddEthnicity(e.target.value)} required>
                    <option value="">Select Ethnicity *</option>
                    {ETHNICITIES.map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                  <select value={addReligion} onChange={(e) => setAddReligion(e.target.value)} required>
                    <option value="">Select Religion *</option>
                    {RELIGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <select value={addSig} onChange={(e) => setAddSig(e.target.value)}>
                    {SPECIAL_INTEREST_GROUPS.map((g) => (
                      <option key={g.value} value={g.value} disabled={addSex === 'Male' && g.value === 'Women'}>
                        SIG: {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '12px', alignItems: 'center' }}>
                  <span>Disability Status *:</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input type="radio" checked={addDisability === 'No'} onChange={() => { setAddDisability('No'); setAddNcpwd(''); }} style={{ width: 'auto', margin: 0 }} /> No
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input type="radio" checked={addDisability === 'Yes'} onChange={() => setAddDisability('Yes')} style={{ width: 'auto', margin: 0 }} /> Yes
                  </label>
                  {addDisability === 'Yes' && (
                    <input placeholder="NCPWD Number *" value={addNcpwd} onChange={(e) => setAddNcpwd(e.target.value.toUpperCase())} required style={{ maxWidth: '260px', marginBottom: 0 }} />
                  )}
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="checkbox" checked={addDiaspora} onChange={(e) => setAddDiaspora(e.target.checked)} style={{ width: 'auto', margin: 0 }} />
                    Diaspora Member (Living Abroad)
                  </label>
                </div>

                {addDiaspora ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <select value={addCountry} onChange={(e) => setAddCountry(e.target.value)} required>
                      <option value="">Country of Residence *</option>
                      {DIASPORA_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input placeholder="City / Region *" value={addCity} onChange={(e) => setAddCity(e.target.value)} required />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <select value={addCounty} onChange={(e) => { setAddCounty(e.target.value); setAddConstituency(''); setAddWard(''); }} required>
                      <option value="">Select County *</option>
                      {KENYA_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select value={addConstituency} onChange={(e) => { setAddConstituency(e.target.value); setAddWard(''); }} disabled={!addCounty} required>
                      <option value="">Select Constituency *</option>
                      {addConstituencies.map((co) => <option key={co} value={co}>{co}</option>)}
                    </select>
                    <select value={addWard} onChange={(e) => setAddWard(e.target.value)} disabled={!addConstituency} required>
                      <option value="">Select Ward *</option>
                      {addWards.map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input placeholder="Phone Number *" value={addPhone} onChange={(e) => setAddPhone(e.target.value.replace(/[^\d+]/g, ''))} required />
                  <input type="email" placeholder="Email Address *" value={addEmail} onChange={(e) => setAddEmail(e.target.value)} required />
                  <input type="text" placeholder="Initial Portal Password *" value={addPassword} onChange={(e) => setAddPassword(e.target.value)} required minLength={6} />
                </div>

                <button type="submit" className="cta-button" style={{ marginTop: '10px' }}>
                  ✅ Register Member &amp; Log Consent
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
