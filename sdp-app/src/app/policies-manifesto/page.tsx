// src/app/policies-manifesto/page.tsx
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import PolicyCard from '@/components/PolicyCard';

export const dynamic = 'force-dynamic';

export default async function PoliciesManifestoPage() {
  const { data: policies } = await supabase
    .from('policies')
    .select('id, title, description, image_url')
    .order('created_at', { ascending: false });

  const hasDynamic = Boolean(policies && policies.length > 0);

  return (
    <section className="content-padding mx-auto max-w-5xl p-4">
      <div className="bg-surface" style={{ padding: '40px', borderRadius: '16px' }}>
        <h1 className="text-4xl font-bold text-center mb-4" style={{ color: '#ffeb3b' }}>
          SDP Kenya Policies &amp; Manifesto
        </h1>
        <p className="lead text-center mb-8" style={{ color: 'rgba(255,255,255,0.88)' }}>
          Official policy pillars of the Social Democratic Party of Kenya (SDP).
        </p>

        {hasDynamic ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {policies!.map((policy) => (
              <PolicyCard
                key={policy.id}
                id={policy.id}
                title={policy.title}
                description={policy.description}
                imageUrl={policy.image_url}
              />
            ))}
          </div>
        ) : (
          <div className="text-center">
            <p style={{ marginBottom: '24px', color: 'rgba(255,255,255,0.9)' }}>
              Explore our complete 5-pillar policy blueprint in the SDP Manifesto &amp; Our Plan sections.
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/manifesto" className="cta-button">
                📋 Open Full SDP Manifesto
              </Link>
              <Link href="/our-plan" className="cta-button" style={{ background: '#0077aa' }}>
                🧭 View Our Strategic Plan &amp; FAQs
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
