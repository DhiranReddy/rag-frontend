'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import RAGLogo from '@/components/RAGLogo';

export default function LandingPage() {
  const router = useRouter();
  const [isAuth] = useState(() => typeof window !== 'undefined' ? isAuthenticated() : false);

  function handleNav() { router.push(isAuth ? '/dashboard' : '/signup'); }

  return (
    <div className="page-glow">

      {/* ===== STICKY NAV ===== */}
      <nav className="top-nav">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 3rem' }}>
          <RAGLogo size={20} textText="Atlas" />
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontWeight: 400, fontFamily: 'var(--font-inter), sans-serif' }}>
            <a href="#features" style={{ transition: 'color 0.15s' }}
               onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-navy)'}
               onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-navy-dim)'}>Features</a>
            <a href="#workflow" style={{ transition: 'color 0.15s' }}
               onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-navy)'}
               onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-navy-dim)'}>Workflow</a>
            <a href="#pricing" style={{ transition: 'color 0.15s' }}
               onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-navy)'}
               onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-navy-dim)'}>Pricing</a>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <a href="/login" style={{ fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontWeight: 400, fontFamily: 'var(--font-inter), sans-serif', transition: 'color 0.15s' }}
               onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-navy)'}
               onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-navy-dim)'}>Sign in</a>
            <button className="btn btn-primary" onClick={handleNav} style={{ padding: '0.5rem 1.1rem', fontSize: '0.82rem' }}>
              Try Atlas <span style={{ marginLeft: '1px', opacity: 0.7 }}>↗</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Nav spacer to prevent content from hiding under fixed nav */}
      <div style={{ height: '4rem' }} />

      {/* ===== HERO ===== */}
      <section className="container" style={{ 
        paddingTop: '1.5rem', 
        paddingBottom: '4.5rem',
        minHeight: 'calc(100vh - 4rem)',
        display: 'flex',
        alignItems: 'center',
      }}>
        <div style={{ maxWidth: '900px' }}>
          {/* Pill tag */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '5px 14px', borderRadius: '9999px',
            border: '1px solid rgba(0,0,0,0.12)',
            fontSize: '0.8rem', color: 'var(--color-navy-dim)',
            marginBottom: '1.5rem', backgroundColor: 'transparent',
            fontFamily: 'var(--font-inter), sans-serif',
            fontWeight: 500, letterSpacing: '0.01em',
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
            An intelligence layer for your private documents
          </div>

          {/* Hero headline */}
          <h1 style={{
            fontSize: 'clamp(3rem, 6.2vw, 6rem)',
            lineHeight: '1.06',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
            fontWeight: 400,
          }}>
            The reading room<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>your team forgot</i><br />
            it needed.
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: 'var(--color-navy-dim)',
            marginBottom: '3rem',
            maxWidth: '500px',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
            fontWeight: 400,
          }}>
            Atlas indexes the documents you live in — contracts, memos, decks,
            research — and lets you converse with them like a quietly brilliant
            analyst. Cited. Versioned. Yours.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button className="btn btn-primary" onClick={handleNav} style={{ padding: '0.75rem 1.65rem', fontSize: '0.9rem' }}>
              Try Atlas — it&apos;s free <span style={{ opacity: 0.7 }}>↗</span>
            </button>
            <a href="#workflow" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 500, transition: 'color 0.15s' }}
               onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-navy)'}
               onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-navy-dim)'}>
              See how it works
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ===== DEMO PREVIEW ===== */}
      <section className="container" style={{ paddingBottom: '6rem' }}>
        <div style={{ borderRadius: '1.5rem', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.08)', backgroundColor: 'rgba(255,255,255,0.5)', boxShadow: '0 2px 40px rgba(0,0,0,0.05)', padding: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 250px', gap: '1.5rem', minHeight: '340px' }}>
            
            {/* Sidebar */}
            <div style={{ borderRight: '1px solid rgba(0,0,0,0.06)', paddingRight: '1.5rem' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-navy-dim)', marginBottom: '1rem', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600 }}>CONVERSATIONS</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ padding: '0.5rem 0.75rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '0.5rem', fontSize: '0.85rem', fontWeight: 500, fontFamily: 'var(--font-inter), sans-serif' }}>Q3 financial overview</div>
                <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Vendor MSA review</div>
                <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Onboarding policy</div>
              </div>
            </div>
            
            {/* Chat Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '0.5rem 1rem' }}>
              <div style={{ alignSelf: 'flex-end', backgroundColor: 'rgba(0,0,0,0.04)', padding: '0.75rem 1.2rem', borderRadius: '1rem', borderBottomRightRadius: '0.25rem', maxWidth: '80%' }}>
                <p style={{ margin: 0, fontSize: '0.875rem', fontFamily: 'var(--font-inter), sans-serif' }}>What&apos;s driving the YoY margin shift in Q3?</p>
              </div>
              
              <div style={{ maxWidth: '90%' }}>
                <p style={{ fontSize: '0.875rem', lineHeight: '1.65', margin: 0, color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>
                  Gross margin climbed from <strong>71% → 76%</strong>, mostly from a renegotiated cloud contract and lower inference costs. FX on EMEA contracts is flagged as the largest unmodeled Q4 risk.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <span style={{ padding: '0.25rem 0.6rem', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9999px', fontSize: '0.72rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-mono), monospace' }}>Q3_Financials.pdf · p.12</span>
                  <span style={{ padding: '0.25rem 0.6rem', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '9999px', fontSize: '0.72rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-mono), monospace' }}>Q3_Financials.pdf · p.27</span>
                </div>
              </div>
            </div>

            {/* Knowledge Sidebar */}
            <div style={{ borderLeft: '1px solid rgba(0,0,0,0.06)', paddingLeft: '1.5rem' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-navy-dim)', marginBottom: '1rem', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600 }}>KNOWLEDGE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {['Q3_Financials.pdf', 'Vendor_MSA_2026.pdf', 'engineering_rfc.md'].map((f) => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--color-navy-dim)' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <span style={{ fontFamily: 'var(--font-mono), monospace', fontSize: '0.75rem' }}>{f}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="container">
        <div className="stats-row">
          {[
            { value: '0.4s', label: 'MEDIAN RETRIEVAL' },
            { value: '98.6%', label: 'CITATION ACCURACY' },
            { value: '12+', label: 'DOCUMENT FORMATS' },
            { value: 'SOC 2', label: 'TYPE II AUDITED' },
          ].map((stat, i) => (
            <div key={i} className="stat-item">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CAPABILITIES ===== */}
      <section id="features" className="container" style={{ paddingTop: '9rem', paddingBottom: '4rem' }}>
        <div style={{ marginBottom: '4.5rem' }}>
          <div className="section-label">CAPABILITIES</div>
          <h2 style={{ fontSize: 'clamp(2.5rem, 4vw, 4rem)', lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: 400 }}>
            Quietly capable.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Loud where it matters.</i>
          </h2>
        </div>

        {/* Bento Grid Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.75rem', marginBottom: '1.75rem' }}>
          
          {/* Large Left Card */}
          <div className="feature-card card-light" style={{ minHeight: '420px' }}>
            <div className="card-icon">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M12 2v20"/></svg>
            </div>
            <h3 style={{ fontSize: '2.2rem' }}>Reads like a research librarian.</h3>
            <p style={{ flex: 1 }}>
              Atlas indexes every paragraph, footnote, and table — then traces every answer back to the exact page it came from. No hallucinations. No vibes.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '3rem' }}>
              {['PDF', 'DOCX', 'TXT', 'MD', 'CSV', 'Pages'].map(f => (
                <span key={f} className="feature-pill">{f}</span>
              ))}
            </div>
          </div>

          {/* Right Stacked Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div className="feature-card card-dark" style={{ flex: 1 }}>
              <div className="card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </div>
              <h3>Sub-second context.</h3>
              <p>Hybrid vector + lexical retrieval keeps answers grounded and fast.</p>
            </div>

            <div className="feature-card card-light" style={{ flex: 1 }}>
              <div className="card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
              </div>
              <h3>Every claim, cited.</h3>
              <p>Inline references with page numbers, hover previews, and source pinning.</p>
            </div>
          </div>
        </div>

        {/* Bento Grid Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.75rem' }}>
          
          {/* Left Image Card */}
          <div style={{ borderRadius: '1.25rem', overflow: 'hidden', position: 'relative', minHeight: '350px', border: '1px solid rgba(0,0,0,0.08)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/workspace.png" alt="Atlas workspace" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '2.5rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.72))' }}>
              <h3 style={{ color: 'white', fontSize: '2rem', marginBottom: '0.75rem' }}>A workspace, not a chatbot.</h3>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem', lineHeight: '1.65', fontFamily: 'var(--font-inter), sans-serif' }}>
                Pin documents to a thread. Compare versions. Annotate. Share with a teammate — they pick up exactly where you left off.
              </p>
            </div>
          </div>

          {/* Right Stacked Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div className="feature-card card-light" style={{ flex: 1 }}>
              <div className="card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <h3>Private by construction.</h3>
              <p>Documents stay scoped to your workspace. Embeddings are never shared across tenants.</p>
            </div>

            <div className="feature-card card-light" style={{ flex: 1 }}>
              <div className="card-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              </div>
              <h3>Multi-format, fluent.</h3>
              <p>PDF, DOCX, MD, CSV, TXT — parsed with structure intact, not flattened to soup.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WORKFLOW ===== */}
      <section id="workflow" className="container" style={{ paddingTop: '9rem', paddingBottom: '9rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '6rem' }}>
          <div>
            <div className="section-label">WORKFLOW</div>
            <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)', letterSpacing: '-0.025em', fontWeight: 400 }}>Three quiet steps.</h2>
          </div>
          
          <div>
            <div className="workflow-step">
              <div className="step-number">01</div>
              <div>
                <h3>Upload anything</h3>
                <p>Drag in PDFs, DOCX, MD, CSV, TXT. Atlas parses structure, tables, and footnotes — not just text.</p>
              </div>
            </div>
            <div className="workflow-step">
              <div className="step-number">02</div>
              <div>
                <h3>Ask in prose</h3>
                <p>No prompt engineering. Ask the question you&apos;d ask a smart colleague. Atlas answers with citations.</p>
              </div>
            </div>
            <div className="workflow-step" style={{ borderBottom: 'none' }}>
              <div className="step-number">03</div>
              <div>
                <h3>Keep the thread</h3>
                <p>Conversations persist. Documents stay pinned. Versions are tracked. Your context compounds.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PRICING CTA ===== */}
      <section id="pricing" className="container" style={{ paddingTop: '6rem', paddingBottom: '11rem', textAlign: 'center' }}>
        <div className="section-label" style={{ justifyContent: 'center' }}>PRICING</div>
        <h2 style={{ fontSize: 'clamp(2.5rem, 4vw, 4rem)', lineHeight: '1.12', letterSpacing: '-0.025em', marginBottom: '1.75rem', fontWeight: 400 }}>
          Start free.<br />
          <i style={{ color: 'var(--color-navy-dim)' }}>Upgrade only when it matters.</i>
        </h2>
        <p style={{ fontSize: '1.05rem', color: 'var(--color-navy-dim)', marginBottom: '3rem', maxWidth: '560px', margin: '0 auto 3rem', lineHeight: '1.7', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 400 }}>
          Atlas Personal is free forever. Teams scale onto a per-seat plan when the work demands shared context.
        </p>
        <button className="btn btn-primary" onClick={handleNav} style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }}>
          Create your workspace <span style={{ opacity: 0.7 }}>↗</span>
        </button>
      </section>

      {/* ===== DARK FOOTER ===== */}
      <footer className="dark-footer">
        <div className="container" style={{ padding: '4.5rem 3rem 3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '4rem', marginBottom: '4rem' }}>
            <div>
              <div style={{ marginBottom: '1.25rem' }}>
                <RAGLogo dark size={24} />
              </div>
              <p style={{ fontSize: '0.875rem', lineHeight: '1.7', maxWidth: '300px', fontFamily: 'var(--font-inter), sans-serif', color: 'rgba(255,255,255,0.5)', fontWeight: 400 }}>
                An intelligence layer for the documents your business runs on. Built for analysts, lawyers, founders, and the quietly meticulous.
              </p>
            </div>
            
            <div>
              <h4>PRODUCT</h4>
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">Changelog</a>
            </div>
            
            <div>
              <h4>COMPANY</h4>
              <a href="#">About</a>
              <a href="#">Security</a>
              <a href="#">Contact</a>
            </div>
            
            <div>
              <h4>LEGAL</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">DPA</a>
            </div>
          </div>
        </div>

        {/* Bottom with giant "Atlas" watermark */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', position: 'relative', overflow: 'hidden', padding: '3rem 0 2rem' }}>
          <div style={{ position: 'absolute', bottom: '-40px', left: '3rem', fontFamily: 'var(--font-serif), serif', fontSize: '16rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.03)', lineHeight: 1, pointerEvents: 'none', userSelect: 'none' }}>
            Atlas
          </div>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
            <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono), monospace', color: 'rgba(255,255,255,0.28)' }}>© 2026 Atlas Knowledge Systems.</span>
            <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono), monospace', color: 'rgba(255,255,255,0.28)' }}>Made with quiet conviction.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
