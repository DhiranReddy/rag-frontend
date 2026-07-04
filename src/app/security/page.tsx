'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function SecurityPage() {
  const securityPillars = [
    {
      title: 'Data Partitioning & Multitenancy',
      description: 'Your workspace database records and vector database indexes are logically partitioned. An account can never read or query the embeddings of another tenant. Scope validation checks run on every single query handler.'
    },
    {
      title: 'Zero Model Training Policy',
      description: 'We do not train language models on your files. The text extracted from your PDF, docx, CSV, or md documents is sent to inference endpoints strictly as temporary context, and is never saved by our foundation model partners.'
    },
    {
      title: 'Encryption at Rest & In Transit',
      description: 'All network connections to the Atlas client and API require TLS 1.3 encryption. Files stored in our knowledge buckets are encrypted using AES-256 with rotation schedules managed by secure key storage.'
    },
    {
      title: 'SOC 2 Type II Audited',
      description: 'Atlas is built on top of cloud infrastructures audited for compliance with SOC 2 Type II, ISO 27001, and HIPAA frameworks. We adhere to rigorous physical and logical security compliance parameters.'
    }
  ];

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        {/* Page Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }}>
          <div className="section-label">Security</div>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            lineHeight: '1.1',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
          }}>
            Zero trust.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Tenancy isolated.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            Your intelligence layer must remain private. At Atlas, we architect our databases, pipelines, and model APIs with standard multitenant isolation principles, keeping your research safe and under your control.
          </p>
        </div>

        {/* Security Pillars Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '5rem' }}>
          {securityPillars.map((pillar, idx) => (
            <div key={idx} className="feature-card card-light" style={{ minHeight: '260px' }}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '0.75rem', fontFamily: 'var(--font-serif), Georgia, serif', color: 'var(--color-navy)' }}>
                {pillar.title}
              </h3>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6', fontFamily: 'var(--font-inter), sans-serif' }}>
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* Detailed Guidelines */}
        <div style={{ maxWidth: '800px', margin: '0 auto', borderTop: '1px solid var(--color-border-light)', paddingTop: '4rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '2.5rem', fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, textAlign: 'center' }}>
            Data Handling Framework
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', fontFamily: 'var(--font-inter), sans-serif', fontSize: '0.95rem' }}>
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Where is my document data stored?</h4>
              <p style={{ color: 'var(--color-navy-dim)', lineHeight: '1.6' }}>
                All document chunks and database records are hosted in secure, regional clouds located in the United States and India, ensuring low latency and compliance with geographical data sovereignty regulations.
              </p>
            </div>
            
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Who has access to my index queries?</h4>
              <p style={{ color: 'var(--color-navy-dim)', lineHeight: '1.6' }}>
                Only verified users who possess active tokens for your specific workspace can query or retrieve document references. Atlas support personnel cannot view or search your records unless you explicitly authorize access for a troubleshooting ticket.
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>How can I request document deletions?</h4>
              <p style={{ color: 'var(--color-navy-dim)', lineHeight: '1.6' }}>
                When you delete a file in the document library tab, Atlas immediately schedules it for deletion. All original texts, database indexes, and vector embeddings corresponding to that file are wiped completely from our disks within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
