'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function DPAPage() {
  const sections = [
    {
      title: '1. Object & Scope of Processing',
      content: 'This Data Processing Addendum ("DPA") applies to the processing of personal data uploaded by users to the Atlas interface. It forms an integral part of the Terms of Service between Atlas Knowledge Systems, Inc. and the customer, regulating data protection compliance in accordance with GDPR, UK GDPR, and other applicable laws.'
    },
    {
      title: '2. Controller & Processor Roles',
      content: 'The user acts as the Data Controller, specifying document scopes and query directions. Atlas acts as the Data Processor, carrying out automated document extraction, text vectorization, similarity searching, and prompt mapping instructions exclusively on behalf of and according to instructions from the Controller.'
    },
    {
      title: '3. Technical & Organizational Measures',
      content: 'Atlas implements robust security frameworks, including tenant-isolated vector namespaces, HTTPS transit layers, encrypted document storage, multi-factor authorization systems, and strict log controls. Our team does not manually read customer data unless authorized for technical support.'
    },
    {
      title: '4. Subprocessors',
      content: 'The Controller agrees that the Processor may engage third-party subprocessors to perform data hosting, database indexing, and AI model inference functions. A current list of subprocessors (including secure cloud providers, vector database hosting platforms, and selected AI endpoints) is maintained and can be provided upon request.'
    },
    {
      title: '5. Security Incident Notification',
      content: 'In the event of a verified physical or logical security breach affecting personal data processed within the Atlas tenant buckets, the Processor will notify the Controller without undue delay (and in any case, within 72 hours) and provide assistance to mitigate risks.'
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
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              lineHeight: '1.1',
              letterSpacing: '-0.025em',
              marginBottom: '1rem',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-serif), Georgia, serif',
            }}>
              Data Processing Addendum (DPA)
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

          {/* Legal signature pointer */}
          <div style={{ marginTop: '4rem', padding: '2rem', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '0.8rem', border: '1px solid var(--color-border-light)' }}>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif), Georgia, serif' }}>Corporate Execution</h4>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.9rem', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>
              Corporate clients requiring signed Standard Contractual Clauses (SCCs) or a signed copy of this DPA can execute it by contacting our compliance desk at <a href="mailto:atlas.document.interface@gmail.com" style={{ borderBottom: '1px solid var(--color-navy)' }}>atlas.document.interface@gmail.com</a>.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
