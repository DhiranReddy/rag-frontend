'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiLogin, apiVerifyOtp, apiResendOtp } from '@/lib/api';
import { setToken, setUser } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP State variables
  const [otpSessionId, setOtpSessionId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpAction, setOtpAction] = useState<'login' | 'signup' | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const err = params.get('error');
      if (err) {
        setTimeout(() => {
          setError(err);
        }, 0);
        window.history.replaceState({}, '', '/login');
      }
    }
  }, []);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiLogin(email.trim().toLowerCase(), password);
      if ('status' in res && res.status === 'otp_pending') {
        setOtpSessionId(res.session_id);
        setOtpAction(res.action);
        setResendCooldown(60);
      } else if ('token' in res) {
        setToken(res.token);
        setUser(res.user);
        router.push('/dashboard');
      }
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }
    setError('');
    setVerifying(true);
    try {
      const res = await apiVerifyOtp(otpSessionId!, otpCode);
      setToken(res.token);
      setUser(res.user);
      router.push('/dashboard');
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0) return;
    setError('');
    try {
      await apiResendOtp(otpSessionId!);
      setResendCooldown(60);
      setOtpCode('');
    } catch (e: unknown) {
      setError((e as Error).message);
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
          overflow: 'hidden',
        }}
      >
        {/* Back button */}
        <div style={{ padding: '2rem 3rem' }}>
          <button
            onClick={() => {
              if (otpSessionId) {
                setOtpSessionId(null);
                setOtpCode('');
                setError('');
              } else {
                router.push('/');
              }
            }}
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
            {otpSessionId ? 'Back to Sign In' : 'Back'}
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
            
            {/* VIEW A: OTP Code Input screen */}
            {otpSessionId ? (
              <>
                <h1
                  style={{
                    fontSize: '2.6rem',
                    color: 'var(--color-navy)',
                    marginBottom: '0.4rem',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.05,
                    fontFamily: 'var(--font-serif), serif',
                    fontWeight: 400,
                  }}
                >
                  Verify your email.
                </h1>
                <p
                  style={{
                    fontSize: '0.95rem',
                    color: 'var(--color-navy-dim)',
                    marginBottom: '2rem',
                    fontFamily: 'var(--font-inter), sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Enter the 6-digit verification code sent to <strong>{email}</strong>.
                </p>

                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
                  <div>
                    <label style={labelStyle} htmlFor="otpCode">VERIFICATION CODE</label>
                    <input
                      id="otpCode"
                      style={{
                        ...inputStyle,
                        letterSpacing: '0.4em',
                        fontSize: '1.5rem',
                        textAlign: 'center',
                        fontWeight: 600,
                      }}
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>

                  {error && (
                    <p style={{ color: '#EF4444', fontSize: '0.875rem', fontFamily: 'var(--font-inter), sans-serif', marginTop: '-0.5rem' }}>
                      {error}
                    </p>
                  )}

                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={verifying}
                    style={{
                      width: '100%',
                      padding: '0.9rem',
                      fontSize: '0.9rem',
                      borderRadius: '9999px',
                      marginTop: '0.5rem',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {verifying ? 'Verifying…' : 'Verify Code ↗'}
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendCooldown > 0}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: resendCooldown > 0 ? 'var(--color-navy-dim)' : 'var(--color-navy)',
                      cursor: resendCooldown > 0 ? 'not-allowed' : 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      textAlign: 'center',
                      fontFamily: 'var(--font-inter), sans-serif',
                      marginTop: '0.2rem',
                    }}
                  >
                    {resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : 'Resend Verification Code'}
                  </button>
                </form>
              </>
            ) : (
              /* VIEW B: Normal Sign-in screen */
              <>
                <h1
                  style={{
                    fontSize: '2.6rem',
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
                    marginBottom: '2rem',
                    fontFamily: 'var(--font-inter), sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Sign in to your reading room.
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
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

                  <div style={{ display: 'flex', alignItems: 'center', margin: '0.85rem 0', gap: '0.75rem' }}>
                    <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(28, 30, 46, 0.08)' }} />
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', fontWeight: 600, letterSpacing: '0.05em' }}>OR</span>
                    <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(28, 30, 46, 0.08)' }} />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                      window.location.href = `${apiBase}/auth/oauth/login`;
                    }}
                    style={{
                      width: '100%',
                      padding: '0.85rem',
                      fontSize: '0.85rem',
                      borderRadius: '9999px',
                      border: '1px solid rgba(28, 30, 46, 0.12)',
                      background: 'transparent',
                      color: 'var(--color-navy)',
                      cursor: 'pointer',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      fontFamily: 'var(--font-inter), sans-serif',
                      transition: 'background-color 0.2s, border-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(28, 30, 46, 0.03)';
                      e.currentTarget.style.borderColor = 'rgba(28, 30, 46, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderColor = 'rgba(28, 30, 46, 0.12)';
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
                    Continue with Social Login
                  </button>
                </form>

                <p
                  style={{
                    textAlign: 'center',
                    marginTop: '1.6rem',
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
              </>
            )}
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
