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
            Rigorous parsing.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Sub-second citation.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
          }}>
            Atlas was designed from the ground up for teams who cannot afford vibes, guesses, or hallucinations. We parse with structure intact, retrieve with speed, and ground every single answer in verifiable truth.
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
            <h3>Structured Parser Engine</h3>
            <p>
              Unlike standard tools that flatten files into unstructured text soup, Atlas preserves tables, footnotes, hierarchical headings, and metadata. Whether it is a multi-page PDF, a Word document, or a complex CSV, your data structures remain intact.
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
            <h3>Hybrid Vector & Lexical Retrieval</h3>
            <p>
              Atlas combines vector embeddings (for semantic meaning and conceptual connections) with traditional lexical keyword searching. This double-layered grounding guarantees that specific figures, codes, or terms are never missed or confused.
            </p>
          </div>

          <div className="feature-card card-light" style={{ minHeight: '300px' }}>
            <div className="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <h3>Tenant-Isolated Embeddings</h3>
            <p>
              Security is our core engineering guideline. All documents uploaded to your workspace are encrypted at rest (AES-256) and in transit (TLS 1.3). Vector databases are partitioned per account, ensuring data never crosses tenant boundaries.
            </p>
          </div>

        </div>

        {/* Interactive workspace highlight card */}
        <div className="feature-card card-dark" style={{ padding: '3.5rem', borderRadius: '1.5rem', marginBottom: '5rem' }}>
          <div style={{ maxWidth: '650px' }}>
            <div className="section-label" style={{ color: 'rgba(255,255,255,0.4)' }}>A Workspace, Not Just A Bot</div>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '1.25rem', color: 'var(--color-white)' }}>
              Pin documents. Compare versions. Converse contextually.
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', lineHeight: '1.7', marginBottom: '2rem' }}>
              Unlike simple conversational LLM interfaces, Atlas is a dedicated research environment. You can pin files to active threads, visually see citation highlights, adjust temperature or retrieval density parameters on the fly, and export your compiled findings directly to clean Markdown formats.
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
            <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-navy)' }}>High-Accuracy Inline Citations</h3>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', lineHeight: '1.65' }}>
              Every claim made by the assistant is tied directly to a source file chunk. The chat interface displays exact PDF page coordinates, table rows, or markdown paragraphs, which you can hover over to preview the raw source context.
            </p>
          </div>
          <div>
            <h3 style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--color-navy)' }}>Extensible Knowledge Retention</h3>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', lineHeight: '1.65' }}>
              Atlas keeps histories of all threads and versioning records. When you upload a newer version of a document, Atlas tracks the changes, letting you query across files or target specific historic revisions, preserving institutional knowledge.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
