"use client";

import { useEffect, useState } from 'react';

interface MediaItem {
  id: number;
  title: string;
  image_url: string;
  description: string;
  media_type: string;
  created_at: string;
}

export default function MediaGalleryPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const res = await fetch('/api/media', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setMedia(data.media || []);
        }
      } catch (err) {
        console.error('Failed to load media', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedia();
  }, []);

  return (
    <>
      <section className="hero-section" style={{ minHeight: '35vh', backgroundImage: "url('/images/hero.png')" }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Party <span className="highlight-magenta animated-accent">Media, Gallery &amp; Uploads</span></h1>
          <p>Official pictures, merchandise, advertisements, and published documents of SDP Kenya.</p>
        </div>
      </section>

      <section className="content-padding">
        <div className="container">
          {loading ? (
            <div className="text-center" style={{ padding: '60px', color: 'var(--color-text-muted)' }}>Loading gallery...</div>
          ) : media.length === 0 ? (
            <div className="text-center bg-surface" style={{ padding: '60px', borderRadius: '12px' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '1.2rem' }}>No media items have been uploaded yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {media.map((item) => {
                const isDoc = item.media_type === 'document';
                return (
                  <div
                    key={item.id}
                    className="bg-surface"
                    style={{
                      borderRadius: '16px',
                      overflow: 'hidden',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ position: 'relative', width: '100%', height: '240px', backgroundColor: '#110610', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isDoc ? (
                          <div style={{ textAlign: 'center', padding: '20px' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '8px' }}>📄</div>
                            <span style={{ color: '#ffeb3b', fontWeight: 700, fontSize: '0.88rem' }}>Official Party Document</span>
                          </div>
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.image_url}
                            alt={item.title}
                            onClick={() => setZoomedImage({ src: item.image_url, alt: item.title })}
                            title="Click to zoom in"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', cursor: 'zoom-in' }}
                          />
                        )}
                        <div
                          style={{
                            position: 'absolute',
                            top: '12px',
                            right: '12px',
                            background:
                              item.media_type === 'merchandise'
                                ? '#9c27b0'
                                : item.media_type === 'advertisement'
                                ? '#00bfff'
                                : item.media_type === 'document'
                                ? '#3cd070'
                                : '#ff1493',
                            color: item.media_type === 'document' ? '#000000' : '#ffffff',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                          }}
                        >
                          {item.media_type}
                        </div>
                      </div>
                      <div style={{ padding: '20px' }}>
                        <h3 style={{ color: '#ffffff', fontSize: '1.2rem', marginBottom: '8px' }}>{item.title}</h3>
                        {item.description && (
                          <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.92rem', lineHeight: '1.5', marginBottom: '12px' }}>
                            {item.description}
                          </p>
                        )}
                        {isDoc && (
                          <a
                            href={item.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="cta-button"
                            style={{ display: 'inline-block', padding: '9px 18px', fontSize: '0.86rem' }}
                          >
                            📥 Download Document
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', cursor: 'zoom-out' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={zoomedImage.src}
            alt={zoomedImage.alt}
            style={{ maxWidth: '95vw', maxHeight: '90vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}
          />
        </div>
      )}
    </>
  );
}
