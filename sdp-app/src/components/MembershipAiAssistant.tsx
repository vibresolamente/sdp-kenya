"use client";

import { useState } from 'react';

interface ChatMessage {
  role: 'assistant' | 'user';
  text: string;
}

const SUGGESTED_QUESTIONS = [
  'How do I become a member?',
  'What are the membership requirements?',
  'How do I resign from membership?',
  'How can I update my personal information?',
  'Where can I download the constitution?',
  'How do I contact the membership office?',
];

function getKnowledgeBaseAnswer(input: string): string {
  const q = input.toLowerCase();

  if (q.includes('resign') || q.includes('exit') || q.includes('leave')) {
    return 'To resign from membership, log into your Member Portal account, select "Resign Membership", review the resignation requirements, and submit your resignation request. You will receive a reference number to track your application, and an authorised officer will review it.';
  }
  if (q.includes('constitution') || q.includes('document')) {
    return 'The full SDP Kenya Constitution is confidential and cannot be downloaded directly on the public website without admin authorization. You can view non-confidential abridged highlights on the Documents page (/documents) or request admin authorization via the Contact page (/contact).';
  }
  if (q.includes('update') || q.includes('edit') || q.includes('profile') || q.includes('otp')) {
    return 'To update your personal information, log into the Member Portal (/membership), open "Edit My Profile", make your changes, and verify them using the One-Time Password (OTP) sent to your registered contact.';
  }
  if (q.includes('contact') || q.includes('office') || q.includes('headquarters') || q.includes('location')) {
    return 'Our National Head Office is at Lwande Apartment, Room 52, along the Kakamega–Kisumu Highway (GPS: 0.268965, 34.750483). You can reach us at 0725 382 047 / 0724 484 592 or sdpkenya@gmail.com, or visit /contact.';
  }
  if (q.includes('requirement') || q.includes('eligib') || q.includes('18') || q.includes('ncpwd')) {
    return 'Membership is open to Kenyan citizens aged 18 years and above (automatically verified from your Date of Birth) who are not members of any other political party. Applicants with disabilities can indicate their status and provide their NCPWD number, and select applicable Special Interest Groups (e.g., Youth, Women, PWDs, Clergy) or Diaspora category.';
  }
  if (q.includes('become a member') || q.includes('join') || q.includes('register')) {
    return 'To become a member, visit the Join Us page (/join-us), complete your personal details (Surname, Other Names, Sex, Date of Birth, County/Constituency/Ward or Diaspora details, mobile number up to 13 characters), and accept the membership declaration and privacy notice.';
  }
  return 'I can help with SDP Kenya membership registration, eligibility (18+), NCPWD & Special Interest Groups, OTP profile updates, resignation procedures, confidential constitution access, and office contacts. Please pick a suggested question or ask about any of these topics.';
}

export default function MembershipAiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: "Hello! I'm your SDP Kenya Membership AI Assistant. How can I help you today?",
    },
  ]);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const sendQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const reply = getKnowledgeBaseAnswer(trimmed);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: reply },
    ]);
    setInput('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', left: '20px', zIndex: 9990 }}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Membership AI Assistant"
          style={{
            background: '#b80028',
            color: '#ffffff',
            border: '2px solid #ffeb3b',
            borderRadius: '999px',
            padding: '12px 18px',
            fontWeight: 800,
            fontSize: '0.9rem',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
          }}
        >
          🤖 AI Membership Assistant
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="Membership AI Assistant"
          style={{
            width: '340px',
            maxWidth: 'calc(100vw - 40px)',
            background: '#111827',
            color: '#ffffff',
            border: '2px solid #ffeb3b',
            borderRadius: '16px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '12px 16px', background: '#b80028', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ fontSize: '0.95rem', display: 'block' }}>🤖 Membership AI Assistant</strong>
              <span style={{ fontSize: '0.75rem', color: '#ffeb3b' }}>Online assistance &amp; Audio Reader ready</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Membership AI Assistant"
              style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 800 }}
            >
              ✕
            </button>
          </div>

          <div style={{ padding: '12px', maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  background: m.role === 'user' ? '#0077aa' : '#1f2937',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontSize: '0.86rem',
                  lineHeight: 1.45,
                  maxWidth: '90%',
                }}
              >
                <p style={{ margin: 0 }}>{m.text}</p>
                {m.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => speakText(m.text)}
                    aria-label="Read response aloud"
                    style={{
                      marginTop: '6px',
                      background: 'rgba(255,255,255,0.12)',
                      color: '#ffeb3b',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '3px 8px',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    🔊 Read Aloud
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {SUGGESTED_QUESTIONS.slice(0, 3).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  color: '#e5e7eb',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '999px',
                  padding: '4px 10px',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.12)', display: 'flex', gap: '8px' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a membership question..."
              aria-label="Ask a membership question"
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: '8px',
                border: '1px solid #4b5563',
                background: '#ffffff',
                color: '#000000',
                fontSize: '0.85rem',
              }}
            />
            <button
              type="submit"
              style={{
                background: '#b80028',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 12px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
