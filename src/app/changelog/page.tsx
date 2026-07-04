'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function ChangelogPage() {
  const updates = [
    {
      version: 'v1.1.0',
      date: 'August 14, 2026',
      title: 'Subscription Tiers & Upload Pipelines',
      description: 'Introducing our new Pro Tier subscription and structural pipeline optimizations.',
      changes: [
        'Razorpay checkout integration for easy upgrade to Atlas Pro (₹830/month).',
        'Added dynamic multi-file upload queuing with precise live progress bars.',
        'Optimized lexical index lookup, improving query latency from 0.8s down to 0.4s.',
        'Added safety thresholds preventing upload and chat operations on limit hit with toast overrides.',
        'Enhanced responsiveness for bento capabilities grid on mobile screens.'
      ]
    },
    {
      version: 'v1.0.0',
      date: 'July 4, 2026',
      title: 'Initial Release: The Quiet Reading Room',
      description: 'Atlas goes live, featuring our proprietary document ingestion parser and chat interface.',
      changes: [
        'Multi-format file parsing: Native PDF text coordinates mapping, docx structure detection, CSV tabular scanning, and clean markdown processing.',
        'Hybrid semantic-lexical query engine grounding all answers with precise inline cited references.',
        'Thread history logs saved locally in secure workspace buckets.',
        'Export conversations instantly to structured markdown formats for reporting.',
        'Full SOC 2 compliance frameworks established for data tenant boundaries.'
      ]
    }
  ];

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        {/* Page Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }}>
          <div className="section-label">Changelog</div>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            lineHeight: '1.1',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
          }}>
            Product updates.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Written with conviction.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            We iterate continuously, polishing details, squeezing out milliseconds of latency, and expanding our ingestion capacity. Keep track of what we have built.
          </p>
        </div>

        {/* Timeline Log */}
        <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
          {/* Vertical timeline bar */}
          <div style={{
            position: 'absolute',
            left: '20px',
            top: '10px',
            bottom: '10px',
            width: '1px',
            backgroundColor: 'var(--color-border)',
            zIndex: 0
          }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
            {updates.map((up, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '2rem', position: 'relative', zIndex: 1 }}>
                
                {/* Bullet */}
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-cream)',
                  border: '1px solid var(--color-navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-mono), monospace',
                  flexShrink: 0,
                  color: 'var(--color-navy)'
                }}>
                  ●
                </div>

                {/* Log Details */}
                <div style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--color-border-light)', borderRadius: '1rem', padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '10px' }}>
                    <span style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif), Georgia, serif', color: 'var(--color-navy)' }}>
                      {up.version}: {up.title}
                    </span>
                    <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono), monospace', color: 'var(--color-navy-dim)' }}>
                      {up.date}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.95rem', color: 'var(--color-navy-dim)', marginBottom: '1.5rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                    {up.description}
                  </p>
                  
                  <ul style={{ paddingLeft: '1.25rem', margin: 0, color: 'var(--color-navy)', fontSize: '0.9rem', lineHeight: '1.7', fontFamily: 'var(--font-inter), sans-serif', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {up.changes.map((ch, cidx) => (
                      <li key={cidx}>{ch}</li>
                    ))}
                  </ul>
                </div>

              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
