"use client";

import { useEffect, useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

export default function AccessibilityWidget() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [readableSpacing, setReadableSpacing] = useState(false);
  const [highlightLinks, setHighlightLinks] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Text-to-Speech (TTS) state
  const [ttsSupported, setTtsSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [ttsNotice, setTtsNotice] = useState('');

  useEffect(() => {
    setTtsSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);

    const savedContrast = localStorage.getItem('contrastMode') === 'on';
    const savedScale = (localStorage.getItem('a11yFontScale') as 'normal' | 'large' | 'xlarge') || 'normal';
    const savedSpacing = localStorage.getItem('a11ySpacing') === 'on';
    const savedLinks = localStorage.getItem('a11yLinks') === 'on';
    const savedMotion = localStorage.getItem('a11yReduceMotion') === 'on';

    setHighContrast(savedContrast);
    setFontScale(savedScale);
    setReadableSpacing(savedSpacing);
    setHighlightLinks(savedLinks);
    setReduceMotion(savedMotion);
  }, []);

  useEffect(() => {
    const body = document.body;
    body.classList.toggle('high-contrast', highContrast);
    body.classList.toggle('a11y-large-text', fontScale === 'large');
    body.classList.toggle('a11y-xlarge-text', fontScale === 'xlarge');
    body.classList.toggle('a11y-readable-spacing', readableSpacing);
    body.classList.toggle('a11y-highlight-links', highlightLinks);
    body.classList.toggle('a11y-reduce-motion', reduceMotion);

    localStorage.setItem('contrastMode', highContrast ? 'on' : 'off');
    localStorage.setItem('a11yFontScale', fontScale);
    localStorage.setItem('a11ySpacing', readableSpacing ? 'on' : 'off');
    localStorage.setItem('a11yLinks', highlightLinks ? 'on' : 'off');
    localStorage.setItem('a11yReduceMotion', reduceMotion ? 'on' : 'off');
  }, [highContrast, fontScale, readableSpacing, highlightLinks, reduceMotion]);

  const stopSpeech = () => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setTtsNotice('');
  };

  const speakText = (rawText: string, label: string) => {
    if (!ttsSupported) {
      setTtsNotice('Text-to-Speech is not supported in this browser.');
      return;
    }
    const cleanText = rawText.replace(/\s+/g, ' ').trim();
    if (!cleanText) {
      setTtsNotice('No readable text found.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 6000));
    utterance.rate = speechRate;
    utterance.lang = lang === 'sw' ? 'sw-KE' : 'en-KE';
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
      setTtsNotice('');
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setPaused(false);
    setTtsNotice(label);
  };

  const handleReadPage = () => {
    const mainEl = document.getElementById('main-content') || document.querySelector('main');
    const text = mainEl?.innerText || document.body.innerText;
    speakText(text, 'Reading page content aloud...');
  };

  const handleReadSelection = () => {
    const selected = window.getSelection()?.toString().trim();
    if (!selected) {
      setTtsNotice('Highlight any text on the page first, then click "Read Selection".');
      return;
    }
    speakText(selected, 'Reading selected text aloud...');
  };

  const handleTogglePause = () => {
    if (!ttsSupported || !speaking) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  const resetAll = () => {
    setHighContrast(false);
    setFontScale('normal');
    setReadableSpacing(false);
    setHighlightLinks(false);
    setReduceMotion(false);
    setSpeechRate(1.0);
    stopSpeech();
  };

  return (
    <div className="no-print" style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 2000 }}>
      {open && (
        <div
          role="dialog"
          aria-label="Accessibility Tools and Text-to-Speech"
          style={{
            width: '320px',
            maxWidth: 'calc(100vw - 32px)',
            background: '#140510',
            color: '#ffffff',
            border: '2px solid #ff0090',
            borderRadius: '16px',
            padding: '18px',
            marginBottom: '12px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <strong style={{ color: '#ffeb3b', fontSize: '0.98rem' }}>♿ Accessibility &amp; Audio Reader</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Accessibility Panel"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 10px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              ✕
            </button>
          </div>

          {/* Text-to-Speech Section */}
          <div style={{ background: 'rgba(255,255,255,0.06)', padding: '12px', borderRadius: '10px', marginBottom: '12px', border: '1px solid rgba(59,216,247,0.3)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3bd8f7', marginBottom: '8px' }}>
              🔊 Text-to-Speech Reader
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <button
                type="button"
                onClick={handleReadPage}
                style={{
                  flex: 1,
                  background: '#c40062',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 10px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ▶ Read Page
              </button>
              <button
                type="button"
                onClick={handleReadSelection}
                style={{
                  flex: 1,
                  background: '#0077aa',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '7px 10px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                💬 Read Selection
              </button>
            </div>
            {speaking && (
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <button
                  type="button"
                  onClick={handleTogglePause}
                  style={{ flex: 1, background: '#ffeb3b', color: '#000', border: 'none', borderRadius: '6px', padding: '6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {paused ? '▶ Resume' : '⏸ Pause'}
                </button>
                <button
                  type="button"
                  onClick={stopSpeech}
                  style={{ flex: 1, background: '#d9534f', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ⏹ Stop
                </button>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span>Reading Speed:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[0.85, 1.0, 1.25, 1.5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeechRate(r)}
                    style={{
                      background: speechRate === r ? '#3bd8f7' : 'rgba(255,255,255,0.12)',
                      color: speechRate === r ? '#000' : '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '2px 7px',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                    }}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
            {ttsNotice && (
              <p style={{ fontSize: '0.75rem', color: '#ffeb3b', margin: '6px 0 0' }}>{ttsNotice}</p>
            )}
          </div>

          {/* Visual & Cognitive Controls */}
          <div style={{ display: 'grid', gap: '8px', fontSize: '0.83rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Text Size:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {(['normal', 'large', 'xlarge'] as const).map((sz, i) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    style={{
                      background: fontScale === sz ? '#ff0090' : 'rgba(255,255,255,0.14)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '5px',
                      padding: '4px 9px',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    {i === 0 ? 'A' : i === 1 ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: highContrast ? '#ffeb3b' : 'rgba(255,255,255,0.08)',
                color: highContrast ? '#000' : '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {highContrast ? '✓ High Contrast Mode (On)' : '◐ High Contrast Mode (Off)'}
            </button>

            <button
              type="button"
              onClick={() => setReadableSpacing(!readableSpacing)}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: readableSpacing ? '#3bd8f7' : 'rgba(255,255,255,0.08)',
                color: readableSpacing ? '#000' : '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {readableSpacing ? '✓ Dyslexia / Wide Spacing (On)' : '🔤 Dyslexia / Wide Spacing (Off)'}
            </button>

            <button
              type="button"
              onClick={() => setHighlightLinks(!highlightLinks)}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: highlightLinks ? '#3cd070' : 'rgba(255,255,255,0.08)',
                color: highlightLinks ? '#000' : '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {highlightLinks ? '✓ Highlight Links & Focus (On)' : '🔗 Highlight Links & Focus (Off)'}
            </button>

            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              style={{
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: reduceMotion ? '#ff69b4' : 'rgba(255,255,255,0.08)',
                color: reduceMotion ? '#000' : '#fff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {reduceMotion ? '✓ Reduce Animations (On)' : '⏸ Reduce Animations (Off)'}
            </button>

            <button
              type="button"
              onClick={resetAll}
              style={{
                marginTop: '4px',
                padding: '7px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.25)',
                background: 'transparent',
                color: 'rgba(255,255,255,0.85)',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              ↺ Reset Accessibility Settings
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open Accessibility and Text-to-Speech Controls"
        aria-expanded={open}
        style={{
          background: 'linear-gradient(135deg, #c40062, #0077aa)',
          color: '#ffffff',
          border: '2px solid #ffffff',
          borderRadius: '999px',
          padding: '12px 18px',
          fontWeight: 800,
          fontSize: '0.9rem',
          cursor: 'pointer',
          boxShadow: '0 8px 25px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span>♿</span>
        <span>Accessibility &amp; Audio</span>
      </button>
    </div>
  );
}
