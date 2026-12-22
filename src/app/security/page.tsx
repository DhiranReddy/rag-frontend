'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function SecurityPage() {
  const securityPillars = [
    {
      title: 'Separated by account',
      description: 'Each passage is stored with its owner. Listing, searching and deleting are all filtered by the signed-in account on the server.'
    },
    {
      title: 'What goes to AI providers',
      description: 'Atlas does not train models on your files. To answer a question, it sends your question and the matching passages to an outside AI provider, whose own data policy then applies.'
    },
    {
      title: 'Passwords and payments',
      description: 'Passwords are stored as salted PBKDF2 hashes, never as plain text. Card details go to Razorpay and are not stored by Atlas.'
    },
    {
      title: 'Protection against hostile text',
      description: 'Uploaded documents are treated as untrusted input and kept separate from the instructions given to the model. This lowers the risk of prompt injection but does not remove it.'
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
            Your files.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Your account only.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            How Atlas handles your documents today. It is an independent project and has not been through a security audit or certification, so please don&apos;t upload confidential, medical or regulated data.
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
                Files are kept in Appwrite cloud storage. Extracted text and search data are kept in MongoDB Atlas.
              </p>
            </div>
            
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Who has access to my index queries?</h4>
              <p style={{ color: 'var(--color-navy-dim)', lineHeight: '1.6' }}>
                Other users cannot search your documents. As with most hosted apps, the person who runs Atlas has technical access to the database and file storage.
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>How can I request document deletions?</h4>
              <p style={{ color: 'var(--color-navy-dim)', lineHeight: '1.6' }}>
                Delete a file in your library and Atlas removes its stored file, text and search data straight away. Backups kept by the hosting providers may last longer.
              </p>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
