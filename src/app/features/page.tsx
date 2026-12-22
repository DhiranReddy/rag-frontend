'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function FeaturesPage() {
  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        {/* Page Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem' }}>
          <div className="section-label">Capabilities</div>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            lineHeight: '1.1',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
          }}>
            Your documents.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Answers with sources.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            Atlas answers questions from the files you upload and shows which files it used. It can still make mistakes, so check the source when an answer matters.
          </p>
        </div>

        {/* Core Capabilities Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '5rem' }}>
          
          <div className="feature-card card-light" style={{ minHeight: '300px' }}>
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
            </div>
            <h3>Six file formats</h3>
            <p>
              Atlas extracts text from PDF, DOCX, CSV, HTML, Markdown and plain text files, then splits it into overlapping passages so an idea isn&apos;t cut off at a boundary.
            </p>
          </div>

          <div className="feature-card card-light" style={{ minHeight: '300px' }}>
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                <line x1="11" y1="8" x2="11" y2="14"/>
                <line x1="8" y1="11" x2="14" y2="11"/>
              </svg>
            </div>
            <h3>Search by meaning</h3>
            <p>
              Vector search matches the meaning of your question, not only its words. It can miss exact codes or IDs, so quote them in full when you search for one.
            </p>
          </div>

          <div className="feature-card card-light" style={{ minHeight: '300px' }}>
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <h3>Private to your account</h3>
            <p>
              Every document is stored with its owner, and every search is filtered to the signed-in user. Ownership is checked on the server, never taken from the browser.
            </p>
          </div>

        </div>

        {/* Interactive workspace highlight card */}
        <div className="feature-card card-dark" style={{ padding: '3.5rem', borderRadius: '1.5rem', marginBottom: '5rem' }}>
          <div style={{ maxWidth: '650px' }}>
            <div className="section-label" style={{ color: 'rgba(255,255,255,0.4)' }}>A Workspace, Not Just A Bot</div>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '1.25rem', color: 'var(--color-white)' }}>
              Upload. Ask. Follow up.
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', lineHeight: '1.7', marginBottom: '2rem' }}>
              Keep separate conversations, choose how many passages Atlas reads for each question, preview the source files, and export a conversation to Markdown.
            </p>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              {['PDF', 'DOCX', 'TXT', 'MD', 'CSV', 'HTML'].map(f => (
                <span key={f} className="feature-pill" style={{ color: 'rgba(255,255,255,0.8)', borderColor: 'rgba(255,255,255,0.2)' }}>{f}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed capabilities sections */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', borderTop: '1px solid var(--color-border-light)', paddingTop: '4rem' }}>
          <div>
            <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-navy)' }}>Sources you can open</h3>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', lineHeight: '1.65' }}>
              Each answer lists the files it drew on, and you can click a file to preview it. Sources are tracked per file, not per page.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-navy)' }}>Follow-up questions</h3>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', lineHeight: '1.65' }}>
              Atlas uses your recent messages as context, so you can ask a follow-up without repeating yourself. Chats are saved in your browser, not on other devices. Uploading a file with the same name replaces it in your library.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
