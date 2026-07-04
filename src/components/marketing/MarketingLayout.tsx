'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { isAuthenticated } from '@/lib/auth';
import RAGLogo from '@/components/RAGLogo';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  const router = useRouter();
  const [isAuth] = useState(() => typeof window !== 'undefined' ? isAuthenticated() : false);

  function handleNav() { 
    router.push(isAuth ? '/dashboard' : '/signup'); 
  }

  return (
    <div className="page-glow">
      {/* ===== STICKY NAV ===== */}
      <nav className="top-nav">
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 3rem' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center' }}>
            <RAGLogo size={20} textText="Atlas" />
          </Link>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontWeight: 400, fontFamily: 'var(--font-inter), sans-serif' }}>
            <Link href="/features" style={{ transition: 'color 0.15s' }}
               className="nav-link-hover">Features</Link>
            <Link href="/#workflow" style={{ transition: 'color 0.15s' }}
               className="nav-link-hover">Workflow</Link>
            <Link href="/pricing" style={{ transition: 'color 0.15s' }}
               className="nav-link-hover">Pricing</Link>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <Link href="/login" style={{ fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontWeight: 400, fontFamily: 'var(--font-inter), sans-serif', transition: 'color 0.15s' }}
               className="nav-link-hover">Sign in</Link>
            <button className="btn btn-primary" onClick={handleNav} style={{ padding: '0.5rem 1.1rem', fontSize: '0.82rem' }}>
              Try Atlas <span style={{ marginLeft: '1px', opacity: 0.7 }}>↗</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Nav spacer to prevent content from hiding under fixed nav */}
      <div style={{ height: '4rem' }} />

      {/* Main Page Content */}
      <main style={{ minHeight: 'calc(100vh - 4rem - 350px)' }}>
        {children}
      </main>

      {/* ===== DARK FOOTER ===== */}
      <footer className="dark-footer">
        <div className="container" style={{ padding: '4.5rem 3rem 3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '4rem', marginBottom: '4rem' }}>
            <div>
              <div style={{ marginBottom: '1.25rem' }}>
                <Link href="/">
                  <RAGLogo dark size={24} />
                </Link>
              </div>
              <p style={{ fontSize: '0.875rem', lineHeight: '1.7', maxWidth: '300px', fontFamily: 'var(--font-inter), sans-serif', color: 'rgba(255,255,255,0.5)', fontWeight: 400 }}>
                An intelligence layer for the documents your business runs on. Built for analysts, lawyers, founders, and the quietly meticulous.
              </p>
            </div>
            
            <div>
              <h4>PRODUCT</h4>
              <Link href="/features">Features</Link>
              <Link href="/pricing">Pricing</Link>
              <Link href="/changelog">Changelog</Link>
            </div>
            
            <div>
              <h4>COMPANY</h4>
              <Link href="/about">About</Link>
              <Link href="/security">Security</Link>
              <Link href="/contact">Contact</Link>
            </div>
            
            <div>
              <h4>LEGAL</h4>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/dpa">DPA</Link>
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

      {/* Styled hover color transitions using standard CSS variables */}
      <style jsx global>{`
        .nav-link-hover {
          color: var(--color-navy-dim) !important;
        }
        .nav-link-hover:hover {
          color: var(--color-navy) !important;
        }
      `}</style>
    </div>
  );
}
