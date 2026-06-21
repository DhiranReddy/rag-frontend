'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiLogin } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiLogin(email.trim().toLowerCase(), password);
      setToken(res.token);
      setUser(res.user);
      router.push('/dashboard');
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.75rem 0',
    border: 'none',
    borderBottom: '1px solid var(--color-border)',
    background: 'transparent',
    fontSize: '1rem',
    color: 'var(--color-navy)',
    outline: 'none',
    fontFamily: 'var(--font-inter), sans-serif',
    fontWeight: 400,
    transition: 'border-color 0.2s',
    letterSpacing: '-0.01em',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.68rem',
    fontWeight: 600,
    color: 'var(--color-navy-dim)',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    display: 'block',
    marginBottom: '0.6rem',
    fontFamily: 'var(--font-inter), sans-serif',
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>

      {/* ===== LEFT PANE — Crumpled Paper ===== */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          backgroundImage: 'url(/crumpled-paper.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '2.5rem 3rem',
        }}
      >
        {/* Top-left logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '8px',
              backgroundColor: 'rgba(255,255,255,0.88)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              fontFamily: 'var(--font-serif), serif',
              fontStyle: 'italic',
              color: 'var(--color-navy)',
              boxShadow: '0 1px 6px rgba(0,0,0,0.14)',
            }}
          >
            A
          </div>
          <span
            style={{
              fontFamily: 'var(--font-serif), serif',
              fontSize: '1.2rem',
              color: 'rgba(255,255,255,0.92)',
              textShadow: '0 1px 4px rgba(0,0,0,0.35)',
              fontWeight: 400,
            }}
          >
            Atlas
          </span>
        </div>

        {/* Bottom quote */}
        <div>
          <p
            style={{
              fontFamily: 'var(--font-serif), serif',
              fontSize: '1.25rem',
              color: 'rgba(255,255,255,0.88)',
              fontStyle: 'italic',
              lineHeight: '1.6',
              marginBottom: '1rem',
              maxWidth: '400px',
              textShadow: '0 1px 4px rgba(0,0,0,0.22)',
              fontWeight: 400,
            }}
          >
            &ldquo;It reads the way a careful person reads — with margins, with memory, with the patience to be wrong before being right.&rdquo;
          </p>
          <p
            style={{
              fontSize: '0.67rem',
              color: 'rgba(255,255,255,0.45)',
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              fontFamily: 'var(--font-inter), sans-serif',
              fontWeight: 500,
            }}
          >
            — ATLAS · INTERNAL DEMO
          </p>
        </div>
      </div>

      {/* ===== RIGHT PANE — Form ===== */}
      <div
        style={{
          flex: 1,
          backgroundColor: 'var(--color-cream)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        {/* Back button */}
        <div style={{ padding: '2rem 3rem' }}>
          <button
            onClick={() => router.push('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.875rem',
              color: 'var(--color-navy-dim)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              fontFamily: 'var(--font-inter), sans-serif',
              fontWeight: 500,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back
          </button>
        </div>

        {/* Form centred */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 4rem',
          }}
        >
          <div style={{ width: '100%', maxWidth: '360px' }}>
            <h1
              style={{
                fontSize: '3rem',
                color: 'var(--color-navy)',
                marginBottom: '0.4rem',
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                fontFamily: 'var(--font-serif), serif',
                fontWeight: 400,
              }}
            >
              Welcome back.
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--color-navy-dim)',
                marginBottom: '3rem',
                fontFamily: 'var(--font-inter), sans-serif',
                fontWeight: 400,
              }}
            >
              Sign in to your reading room.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div>
                <label style={labelStyle} htmlFor="loginEmail">EMAIL</label>
                <input
                  id="loginEmail"
                  style={inputStyle}
                  type="email"
                  placeholder="you@studio.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--color-navy)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }} htmlFor="loginPassword">PASSWORD</label>
                  <a href="#" style={{ fontSize: '0.78rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 500 }}>Forgot?</a>
                </div>
                <input
                  id="loginPassword"
                  style={inputStyle}
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--color-navy)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                />
              </div>

              {error && (
                <p style={{ color: '#EF4444', fontSize: '0.875rem', fontFamily: 'var(--font-inter), sans-serif', marginTop: '-0.5rem' }}>
                  {error}
                </p>
              )}

              <button
                id="loginButton"
                className="btn btn-primary"
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  fontSize: '0.9rem',
                  borderRadius: '9999px',
                  marginTop: '0.5rem',
                  letterSpacing: '-0.01em',
                }}
              >
                {loading ? 'Signing in…' : 'Sign in ↗'}
              </button>
            </form>

            <p
              style={{
                textAlign: 'center',
                marginTop: '2rem',
                fontSize: '0.875rem',
                color: 'var(--color-navy-dim)',
                fontFamily: 'var(--font-inter), sans-serif',
                fontWeight: 400,
              }}
            >
              New here?{' '}
              <Link href="/signup" style={{ color: 'var(--color-navy)', fontWeight: 600 }}>
                Create a workspace
              </Link>
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div style={{ padding: '2rem 3rem' }}>
          <span
            style={{
              fontSize: '0.75rem',
              color: 'var(--color-navy-dim)',
              fontFamily: 'var(--font-mono), monospace',
              fontWeight: 400,
            }}
          >
            © Atlas 2026
          </span>
        </div>
        </div>
      </div>
  );
}
