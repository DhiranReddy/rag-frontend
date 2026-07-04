'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function PricingPage() {
  const router = useRouter();
  const [isAuth] = useState(() => typeof window !== 'undefined' ? isAuthenticated() : false);

  function handleNav() {
    router.push(isAuth ? '/dashboard' : '/signup');
  }

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        {/* Page Header */}
        <div style={{ maxWidth: '800px', marginBottom: '5rem', textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' }}>
          <div className="section-label" style={{ justifyContent: 'center' }}>Pricing</div>
          <h1 style={{
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            lineHeight: '1.1',
            letterSpacing: '-0.025em',
            marginBottom: '1.5rem',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-serif), Georgia, serif',
          }}>
            Simple plans.<br />
            <i style={{ color: 'var(--color-navy-dim)' }}>Upgrade as you grow.</i>
          </h1>
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.7',
            fontFamily: 'var(--font-inter), sans-serif',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Choose the workspace capability that matches your workload. Build, search, and analyze your custom document indexes with ease.
          </p>
        </div>

        {/* Pricing Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', maxWidth: '960px', margin: '0 auto 6rem' }}>
          
          {/* Personal Plan */}
          <div className="feature-card card-light" style={{ padding: '3rem', minHeight: '480px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--color-navy-dim)', marginBottom: '0.5rem', fontWeight: 600 }}>PERSONAL</div>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}>
                Free <span style={{ fontSize: '1rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>/ forever</span>
              </h2>
              <p style={{ marginBottom: '2rem' }}>Perfect for individuals organizing personal files, study materials, and memos.</p>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', fontFamily: 'var(--font-inter), sans-serif', fontSize: '0.9rem', color: 'var(--color-navy)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Up to 5 documents active
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  50 queries per day
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  10 MB maximum file size
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Standard retrieval models
                </li>
              </ul>
            </div>
            
            <button className="btn btn-primary" onClick={handleNav} style={{ width: '100%', padding: '0.85rem', marginTop: '2.5rem', backgroundColor: 'transparent', border: '1px solid var(--color-navy)', color: 'var(--color-navy)' }}>
              Get Started Free
            </button>
          </div>

          {/* Pro Plan */}
          <div className="feature-card card-dark" style={{ padding: '3rem', minHeight: '480px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '2px solid var(--color-border)', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>PRO WORKSPACE</span>
                <span style={{ fontSize: '0.72rem', backgroundColor: 'rgba(255,255,255,0.15)', padding: '3px 8px', borderRadius: '12px', color: '#fff', fontWeight: 500, fontFamily: 'var(--font-inter), sans-serif' }}>POPULAR</span>
              </div>
              <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400, color: 'var(--color-white)' }}>
                ₹830 <span style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-inter), sans-serif' }}>/ month ($10)</span>
              </h2>
              <p style={{ marginBottom: '2rem', color: 'rgba(255,255,255,0.7)' }}>For professional researchers, lawyers, developers, and analysts needing deep contexts.</p>
              
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', fontFamily: 'var(--font-inter), sans-serif', fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Unlimited documents active
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Unlimited queries per day
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  100 MB maximum file size
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-green)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Priority hybrid indexing & adjustable models
                </li>
              </ul>
            </div>
            
            <button className="btn btn-primary" onClick={handleNav} style={{ width: '100%', padding: '0.85rem', marginTop: '2.5rem', backgroundColor: '#fff', color: '#1C1E2E' }}>
              Upgrade to Pro ↗
            </button>
          </div>

        </div>

        {/* FAQs */}
        <div style={{ maxWidth: '800px', margin: '0 auto', borderTop: '1px solid var(--color-border-light)', paddingTop: '5rem' }}>
          <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '3rem', fontFamily: 'var(--font-serif), Georgia, serif' }}>Pricing FAQs</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>How does document counting work?</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6' }}>
                On the Free plan, you can have up to 5 documents in your repository. If you reach this limit, you can delete old files to free up space, or upgrade to Pro for unlimited files.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>What payment methods are supported?</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6' }}>
                We support major international credit/debit cards, UPI, Netbanking, and popular wallets through our payment gateway integration with Razorpay.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontWeight: 600 }}>Can I downgrade back to Free anytime?</h4>
              <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.92rem', lineHeight: '1.6' }}>
                Yes. If you choose to downgrade, your account remains Pro until the end of your billing cycle. After that, you will return to Personal tier limits.
              </p>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
