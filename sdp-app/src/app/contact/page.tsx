"use client";

import { useState } from 'react';
import Link from 'next/link';
import { SDP_HEAD_OFFICE } from '@/lib/documentsData';

export default function Contact() {
  const [status, setStatus] = useState('');
  const [inquiryDept, setInquiryDept] = useState('General Secretariat');
  const [hqZoomed, setHqZoomed] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('Sending...');

    const formData = new FormData(e.currentTarget);
    const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
    const payload = {
      name: raw.name,
      email: raw.email,
      subject: `[${inquiryDept}] ${raw.subject}`,
      message: raw.message,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setStatus('✅ Message sent successfully! Our team will respond shortly.');
        (e.target as HTMLFormElement).reset();
      } else {
        setStatus('⚠️ Failed to send message. Please try again.');
      }
    } catch {
      setStatus('⚠️ An error occurred. Please try again later.');
    }
  };

  const handleDownloadKml = () => {
    const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Placemark>
    <name>Social Democratic Party of Kenya (SDP) - National Head Office</name>
    <description>${SDP_HEAD_OFFICE.building}, ${SDP_HEAD_OFFICE.street}, ${SDP_HEAD_OFFICE.postalAddress}</description>
    <Point>
      <coordinates>${SDP_HEAD_OFFICE.lng},${SDP_HEAD_OFFICE.lat},0</coordinates>
    </Point>
  </Placemark>
</kml>`;
    const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SDP_Kenya_Kakamega_Head_Office.kml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="hero-section" style={{ minHeight: '30vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>Connect with <span className="highlight-magenta animated-accent">SDP Kenya</span></h1>
          <p>Official National Head Office in Kakamega, Secretariat Correspondence &amp; ICT Support Desk.</p>
        </div>
      </section>

      <section id="contact" className="content-padding">
        <div className="container">
          <div className="contact-grid">

            <div className="contact-info">
              <h2>Official Correspondence</h2>
              <p>
                For all formal party, regulatory, media, and legal inquiries, use the official details below referencing our filing number.
              </p>
              <table className="official-contact-table">
                <tbody>
                  <tr><td><strong>Reference No:</strong></td><td>{SDP_HEAD_OFFICE.orppRef}</td></tr>
                  <tr><td><strong>Correspondent:</strong></td><td>Nyumbah Nyanjong&apos; Duncan (Mr.)</td></tr>
                  <tr><td><strong>Building &amp; Room:</strong></td><td>{SDP_HEAD_OFFICE.building}</td></tr>
                  <tr><td><strong>Street / Highway:</strong></td><td>{SDP_HEAD_OFFICE.street}</td></tr>
                  <tr><td><strong>Landmarks:</strong></td><td>{SDP_HEAD_OFFICE.landmarks}</td></tr>
                  <tr><td><strong>Postal Address:</strong></td><td>{SDP_HEAD_OFFICE.postalAddress}</td></tr>
                  <tr><td><strong>Official Email:</strong></td><td><a href={`mailto:${SDP_HEAD_OFFICE.email}`}>{SDP_HEAD_OFFICE.email}</a></td></tr>
                  <tr><td><strong>Official Phone:</strong></td><td>{SDP_HEAD_OFFICE.phone}</td></tr>
                  <tr><td><strong>Official Portal:</strong></td><td><Link href="/">sdpkenya.co.ke</Link></td></tr>
                </tbody>
              </table>

              {/* Dedicated ICT & Technical Support Contact */}
              <div
                id="ict-support"
                style={{
                  marginTop: '24px',
                  padding: '18px',
                  background: 'rgba(59,216,247,0.1)',
                  border: '1px solid rgba(59,216,247,0.35)',
                  borderRadius: '12px',
                }}
              >
                <h3 style={{ color: '#3bd8f7', fontSize: '1.05rem', marginBottom: '8px' }}>
                  💻 ICT Team &amp; Digital Portal Support
                </h3>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '10px', color: 'rgba(255,255,255,0.9)' }}>
                  Need help with Form PPM1 registration, OTP verification, Member Portal access, Data Protection requests, or reporting a technical issue?
                </p>
                <p style={{ fontSize: '0.88rem', margin: '0 0 6px' }}>
                  <strong>ICT Helpdesk:</strong>{' '}
                  <a href={`mailto:${SDP_HEAD_OFFICE.email}?subject=ICT%20Support%20Request`} style={{ color: '#ffeb3b', textDecoration: 'underline' }}>
                    {SDP_HEAD_OFFICE.email}
                  </a>{' '}
                  · Tel: 0725 382 047
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInquiryDept('ICT & Digital Portal Support');
                    const el = document.getElementById('inquiry-form-box');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    const subj = document.getElementById('inquiry-subject-input') as HTMLInputElement | null;
                    if (subj) {
                      if (!subj.value) subj.value = 'ICT & Digital Portal Support Request';
                      setTimeout(() => subj.focus(), 350);
                    }
                  }}
                  className="cta-button"
                  style={{ padding: '7px 14px', fontSize: '0.82rem', marginTop: '6px', background: '#0077aa' }}
                >
                  Select ICT Support in Inquiry Form →
                </button>
              </div>

              <h3 className="mt-5">Follow Our Official Handles</h3>
              <div className="social-links" style={{ fontSize: '1rem', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                <a href="https://facebook.com/SDPKenya" target="_blank" rel="noopener noreferrer">📘 Facebook (SDPKenya)</a>
                <a href="https://x.com/SDPKenya" target="_blank" rel="noopener noreferrer">𝕏 / Twitter (@SDPKenya)</a>
                <a href="https://instagram.com/SDPKenya" target="_blank" rel="noopener noreferrer">📸 Instagram (SDPKenya)</a>
                <a href="https://linkedin.com/company/SDPKenya" target="_blank" rel="noopener noreferrer">💼 LinkedIn (SDPKenya)</a>
                <a href="https://tiktok.com/@SDPKenya" target="_blank" rel="noopener noreferrer">🎵 TikTok (@SDPKenya)</a>
              </div>
            </div>

            <div id="inquiry-form-box" className="contact-form-container">
              <h2>Send an Inquiry</h2>
              <form className="contact-form" onSubmit={handleSubmit}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px', color: '#ffeb3b' }}>
                  Department / Recipient
                </label>
                <select
                  value={inquiryDept}
                  onChange={(e) => setInquiryDept(e.target.value)}
                  aria-label="Inquiry Department"
                >
                  <option value="General Secretariat">General National Secretariat</option>
                  <option value="ICT & Digital Portal Support">ICT Team &amp; Digital Portal Support</option>
                  <option value="Data Protection Officer">Data Protection &amp; Privacy Officer</option>
                  <option value="Membership & IPPMS Desk">Membership &amp; Form PPM1 Desk</option>
                  <option value="Media & Press">Media &amp; Public Relations</option>
                </select>

                <input type="text" name="name" placeholder="Your Full Name *" required />
                <input type="email" name="email" placeholder="Your Email Address *" required />
                <input id="inquiry-subject-input" type="text" name="subject" placeholder="Subject of Inquiry *" required />
                <textarea name="message" placeholder="Your Message for CHANGE..." rows={6} required></textarea>

                <button type="submit" className="cta-button">Send Inquiry</button>

                {status && <p className="mt-5 font-bold" style={{ color: 'var(--color-teal)' }}>{status}</p>}
              </form>
            </div>
          </div>

          {/* KAKAMEGA HEAD OFFICE EXACT MAP PIN & XML/KML COORDINATES */}
          <div
            id="head-office-map"
            className="bg-surface"
            style={{ marginTop: '40px', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.25)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <h2 style={{ color: '#ffeb3b', fontSize: '1.6rem', marginBottom: '6px' }}>
                  📍 Kakamega National Head Office — Exact Map Pin
                </h2>
                <p style={{ margin: 0, fontSize: '0.98rem', color: 'rgba(255,255,255,0.92)' }}>
                  <strong>{SDP_HEAD_OFFICE.building}</strong>, {SDP_HEAD_OFFICE.street} ({SDP_HEAD_OFFICE.landmarks})
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#3bd8f7' }}>
                  GPS Coordinates:{' '}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${SDP_HEAD_OFFICE.lat},${SDP_HEAD_OFFICE.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#3bd8f7', textDecoration: 'underline', fontWeight: 700 }}
                  >
                    {SDP_HEAD_OFFICE.lat}° N, {SDP_HEAD_OFFICE.lng}° E
                  </a>{' '}
                  · {SDP_HEAD_OFFICE.postalAddress}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${SDP_HEAD_OFFICE.lat}&mlon=${SDP_HEAD_OFFICE.lng}#map=16/${SDP_HEAD_OFFICE.lat}/${SDP_HEAD_OFFICE.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-button"
                  style={{ padding: '10px 18px', fontSize: '0.86rem', background: '#0077aa' }}
                >
                  🗺️ Open in OpenStreetMap
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${SDP_HEAD_OFFICE.lat},${SDP_HEAD_OFFICE.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-button"
                  style={{ padding: '10px 18px', fontSize: '0.86rem' }}
                >
                  📌 Open in Google Maps
                </a>
                <button
                  type="button"
                  onClick={handleDownloadKml}
                  className="cta-button"
                  style={{ padding: '10px 18px', fontSize: '0.86rem', background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.3)' }}
                >
                  📥 Download XML/KML Pin
                </button>
              </div>
            </div>

            <div
              style={{ marginBottom: '20px', borderRadius: '14px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)', background: '#111', position: 'relative', cursor: 'zoom-in' }}
              onClick={() => setHqZoomed(true)}
              title="Click to zoom in on SDP Kenya National Head Office"
            >
              <img
                src="/images/sdp-headquarters.jpg"
                alt="SDP Kenya National Head Office — Lwande Apartment, Kakamega"
                style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', display: 'block', imageRendering: 'auto' }}
              />
              <span style={{ position: 'absolute', bottom: '10px', right: '12px', background: 'rgba(0,0,0,0.75)', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}>
                🔍 Click to Zoom
              </span>
            </div>

            {hqZoomed && (
              <div
                onClick={() => setHqZoomed(false)}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', cursor: 'zoom-out' }}
              >
                <img
                  src="/images/sdp-headquarters.jpg"
                  alt="SDP Kenya National Head Office — Zoomed"
                  style={{ maxWidth: '95vw', maxHeight: '90vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}
                />
              </div>
            )}

            <div style={{ borderRadius: '14px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)', height: '380px', background: '#111' }}>
              <iframe
                title="SDP Kenya National Head Office - Lwande Apartment, Kakamega-Kisumu Highway"
                width="100%"
                height="380"
                style={{ border: 0 }}
                loading="lazy"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${SDP_HEAD_OFFICE.lng - 0.015}%2C${SDP_HEAD_OFFICE.lat - 0.012}%2C${SDP_HEAD_OFFICE.lng + 0.015}%2C${SDP_HEAD_OFFICE.lat + 0.012}&layer=mapnik&marker=${SDP_HEAD_OFFICE.lat}%2C${SDP_HEAD_OFFICE.lng}`}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
