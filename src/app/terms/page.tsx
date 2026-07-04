'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function TermsPage() {
  const sections = [
    {
      title: '1. Acceptance of Terms',
      content: 'By accessing or using the Atlas interface, platform, or services, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not access or use the platform.'
    },
    {
      title: '2. User Accounts & Responsibilities',
      content: 'You must provide accurate account information during signup. You are solely responsible for protecting your account passwords and authorization tokens. Any upload of copyrighted, illegal, or malicious file material is strictly prohibited and constitutes grounds for immediate account suspension.'
    },
    {
      title: '3. Fees, Billing & Upgrades',
      content: 'Certain services are paid on a subscription basis (e.g. Atlas Pro). All payments are securely processed via Razorpay. Subscriptions are billed monthly and renew automatically. You can cancel your subscription at any time through the dashboard settings. Refunds are subject to our refund policy guidelines.'
    },
    {
      title: '4. Acceptable Fair Use',
      content: 'To maintain system health and low latency, limits are applied to document uploads and daily queries according to your tier. Scripts or bots designed to flood the query handlers or scrape assistant answers are prohibited.'
    },
    {
      title: '5. Limitation of Liability',
      content: 'Atlas is provided "as is" and "as available". We do not warrant that the extracted data, vector retrievals, or assistant answers will be entirely error-free. We disclaim all liability for business interruptions, data loss, or decisions made based on grounding citation previews.'
    }
  ];

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Page Header */}
          <div style={{ marginBottom: '4rem' }}>
            <div className="section-label">Legal</div>
            <h1 style={{
              fontSize: 'clamp(2cell, 4vw, 3.5rem)',
              lineHeight: '1.1',
              letterSpacing: '-0.025em',
              marginBottom: '1rem',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-serif), Georgia, serif',
            }}>
              Terms of Service
            </h1>
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--color-navy-dim)',
              fontFamily: 'var(--font-mono), monospace'
            }}>
              Last updated: August 14, 2026
            </p>
          </div>

          {/* Legal Articles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', fontFamily: 'var(--font-inter), sans-serif', lineHeight: '1.7', fontSize: '0.98rem', color: 'var(--color-navy)' }}>
            {sections.map((sec, idx) => (
              <div key={idx} style={{ borderBottom: '1px solid var(--color-border-light)', paddingBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', fontFamily: 'var(--font-serif), Georgia, serif', color: 'var(--color-navy)' }}>
                  {sec.title}
                </h3>
                <p style={{ color: 'var(--color-navy-dim)' }}>
                  {sec.content}
                </p>
              </div>
            ))}
          </div>

          {/* Legal details */}
          <div style={{ marginTop: '4rem', padding: '2rem', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '0.8rem', border: '1px solid var(--color-border-light)' }}>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif), Georgia, serif' }}>Governing Law</h4>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.9rem', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>
              These Terms of Service shall be governed by and construed in accordance with the laws of the State of California, United States, without regard to conflict of law principles.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
