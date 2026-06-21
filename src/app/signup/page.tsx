'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiSignup } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await apiSignup(email.trim().toLowerCase(), password, name.trim() || undefined);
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
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      
      {/* Left Pane - Form */}
      <div style={{ flex: 1, backgroundColor: 'var(--color-cream)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top bar */}
        <div style={{ padding: '1.25rem 2.5rem' }}>
          <button 
            onClick={() => router.push('/')}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '6px', 
              fontSize: '0.875rem', color: 'var(--color-navy-dim)',
              background: 'none', border: 'none', cursor: 'pointer',
              padding: 0, fontFamily: 'var(--font-inter), sans-serif',
              fontWeight: 500,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            Back
          </button>
        </div>

        {/* Form Container */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3.5rem' }}>
          <div style={{ width: '100%', maxWidth: '380px' }}>
            
            <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', color: 'var(--color-navy)', marginBottom: '0.4rem', lineHeight: '1.05', letterSpacing: '-0.03em', fontFamily: 'var(--font-serif), serif', fontWeight: 400 }}>
              Begin your<br /><i style={{ color: 'var(--color-navy-dim)' }}>reading</i><br />room.
            </h1>
            
            <p style={{ fontSize: '0.875rem', color: 'var(--color-navy-dim)', marginBottom: '1.5rem', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 400 }}>
              Free forever for individual researchers.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={labelStyle} htmlFor="name">FULL NAME</label>
                <input
                  id="name"
                  style={inputStyle}
                  type="text"
                  placeholder="Ada Lovelace"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--color-navy)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="email">EMAIL</label>
                <input
                  id="email"
                  style={inputStyle}
                  type="email"
                  placeholder="you@studio.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--color-navy)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="password">PASSWORD</label>
                <input
                  id="password"
                  style={inputStyle}
                  type="password"
                  placeholder="Min. 6 characters"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--color-navy)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
                />
              </div>

              {error && <p style={{ color: '#EF4444', fontSize: '0.875rem', fontFamily: 'var(--font-inter), sans-serif', marginTop: '-0.5rem' }}>{error}</p>}

              <button 
                className="btn btn-primary" 
                type="submit" 
                disabled={loading}
                style={{ width: '100%', marginTop: '0.25rem', padding: '0.8rem', fontSize: '0.875rem', borderRadius: '9999px' }}
              >
                {loading ? 'Creating…' : 'Create workspace ↗'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 400 }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: 'var(--color-navy)', fontWeight: 600 }}>Sign in</Link>
            </p>

          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '1.25rem 2.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-mono), monospace', fontWeight: 400 }}>© Atlas 2026</span>
        </div>
      </div>

      {/* Right Pane - Visual */}
      <div 
        style={{ 
          flex: 1, 
          position: 'relative',
          backgroundImage: 'url(/crumpled-paper.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '3rem'
        }}
      >
        <div style={{ maxWidth: '420px' }}>
          <p style={{ fontFamily: 'var(--font-serif), serif', fontSize: '1.35rem', color: 'rgba(255,255,255,0.92)', fontStyle: 'italic', marginBottom: '1rem', lineHeight: '1.55', textShadow: '0 1px 4px rgba(0,0,0,0.25)', fontWeight: 400 }}>
            &ldquo;I needed a quiet place where my documents could speak to one another. Atlas is that place.&rdquo;
          </p>
          <p style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.14em', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 500 }}>
            — A RESEARCHER, 2026
          </p>
        </div>
      </div>

    </div>
  );
}
