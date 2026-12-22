'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function AboutPage() {
  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        {/* Page Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }}>
          <div className="section-label">Company</div>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            lineHeight: '1.1',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
          }}>
            Made with<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>quiet conviction.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            Atlas is an independent project by Dhiran Reddy, a backend and AI engineer in Bengaluru. It is built on a simple idea: a tool that answers from your documents should always show which ones it used.
          </p>
        </div>

        {/* Editorial Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '5rem', marginBottom: '5rem', borderTop: '1px solid var(--color-border-light)', paddingTop: '4rem' }}>
          <div>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}>Our Philosophy</h2>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '1rem', lineHeight: '1.75', marginBottom: '1.5rem', fontFamily: 'var(--font-inter), sans-serif' }}>
              The modern web is filled with chatbots that generate summaries without context. You ask a question, and you receive paragraphs of plausible-sounding text, but no way to know where it came from. For serious professionals — analysts, lawyers, founders, and researchers — this is not just unhelpful; it is high-risk.
            </p>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '1rem', lineHeight: '1.75', marginBottom: '1.5rem', fontFamily: 'var(--font-inter), sans-serif' }}>
              We built Atlas as a <strong>reading room</strong> rather than a chatbot. It indexes the documents you upload and searches them by meaning. When Atlas answers a question, it points to the files the answer came from.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ borderLeft: '3px solid var(--color-navy)', paddingLeft: '1.5rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Attention is Scarce</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6', fontFamily: 'var(--font-inter), sans-serif' }}>
                We avoid flashing alerts, notification badges, or synthetic engagement prompts. We build tools that stay quiet until you query them.
              </p>
            </div>
            
            <div style={{ borderLeft: '3px solid var(--color-navy)', paddingLeft: '1.5rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Sources come first</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6', fontFamily: 'var(--font-inter), sans-serif' }}>
                Answers list the files they drew on, so you can check them.
              </p>
            </div>

            <div style={{ borderLeft: '3px solid var(--color-navy)', paddingLeft: '1.5rem' }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Security is Architectural</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6', fontFamily: 'var(--font-inter), sans-serif' }}>
                We believe your private documents belong only to you. Searches are limited to your own account, and your files are not used to train models.
              </p>
            </div>
          </div>
        </div>

        {/* Footnote card */}
        <div className="feature-card card-light" style={{ padding: '3rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, marginBottom: '1rem' }}>Interested in partnering or have questions?</h3>
          <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
            Questions, bug reports and feedback are all welcome.
          </p>
          <a href="/contact" className="btn btn-primary" style={{ display: 'inline-flex' }}>
            Get in touch
          </a>
        </div>
      </section>
    </MarketingLayout>
  );
}
