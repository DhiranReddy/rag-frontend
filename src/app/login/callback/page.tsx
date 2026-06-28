'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { setToken, setUser } from '@/lib/auth';

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const userId = searchParams.get('user_id');
    const email = searchParams.get('email');
    const name = searchParams.get('name');

    if (token && userId && email) {
      // Store session data locally
      setToken(token);
      setUser({
        user_id: userId,
        email: email,
        name: name || email.split('@')[0],
        created_at: Date.now(),
      });

      // Redirect to dashboard
      router.replace('/dashboard');
    } else {
      // Redirect to login with error if parameters are missing
      const errorMsg = encodeURIComponent('Authentication failed. Missing session details.');
      router.replace(`/login?error=${errorMsg}`);
    }
  }, [router, searchParams]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
      {/* Elegant minimalist spinner */}
      <div className="spinner" style={{
        width: '40px',
        height: '40px',
        border: '3px solid rgba(28, 30, 46, 0.1)',
        borderTop: '3px solid var(--color-navy)',
        borderRadius: '50%',
        animation: 'spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite'
      }} />
      
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontSize: '1.5rem',
          color: 'var(--color-navy)',
          fontFamily: 'var(--font-serif), serif',
          marginBottom: '0.4rem',
        }}>
          Establishing session
        </h1>
        <p style={{
          fontSize: '0.85rem',
          color: 'var(--color-navy-dim)',
          fontFamily: 'var(--font-inter), sans-serif',
          letterSpacing: '-0.01em',
        }}>
          Preparing your reading room...
        </p>
      </div>

      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      width: '100vw',
      backgroundColor: 'var(--color-cream)',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Suspense fallback={
        <div style={{ textAlign: 'center', fontFamily: 'var(--font-inter), sans-serif', color: 'var(--color-navy-dim)' }}>
          Loading authentication...
        </div>
      }>
        <CallbackHandler />
      </Suspense>
    </div>
  );
}
