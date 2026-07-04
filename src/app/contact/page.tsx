'use client';
import { useState } from 'react';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [companySize, setCompanySize] = useState('1-10');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');
    setLoading(true);
    
    // Simulate submission latency
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    }, 1500);
  };

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '5rem', alignItems: 'start', maxWidth: '1080px', margin: '0 auto' }}>
          
          {/* Left info column */}
          <div>
            <div className="section-label">Contact</div>
            <h1 style={{
              fontSize: 'clamp(2.5rem, 4.5vw, 4rem)',
              lineHeight: '1.1',
              letterSpacing: '-0.025em',
              marginBottom: '1.5rem',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-serif), Georgia, serif',
            }}>
              Talk to us.<br />
              <i style={{ color: 'var(--color-navy-dim)' }}>We are responsive.</i>
            </h1>
            <p style={{
              fontSize: '1.05rem',
              color: 'var(--color-navy-dim)',
              lineHeight: '1.7',
              fontFamily: 'var(--font-inter), sans-serif',
              marginBottom: '3rem'
            }}>
              Have questions about security, private deployment options, API limits, or customized parsers? Tell us what you are building.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontFamily: 'var(--font-inter), sans-serif' }}>
              <div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--color-navy-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem', fontWeight: 600 }}>SUPPORT & INQUIRIES</h4>
                <a href="mailto:atlas.document.interface@gmail.com" style={{ fontSize: '1.15rem', color: 'var(--color-navy)', borderBottom: '1px solid var(--color-navy)', paddingBottom: '2px', fontWeight: 500 }}>
                  atlas.document.interface@gmail.com
                </a>
              </div>
              
              <div>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--color-navy-dim)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.5rem', fontWeight: 600 }}>OFFICE LOCATION</h4>
                <p style={{ fontSize: '1rem', color: 'var(--color-navy)', lineHeight: '1.5' }}>
                  Bangalore, India
                </p>
              </div>
            </div>
          </div>

          {/* Right form card */}
          <div className="feature-card card-light" style={{ padding: '3rem', borderRadius: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', position: 'relative' }}>
            {success ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(34, 197, 94, 0.1)',
                  color: 'var(--color-green)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  margin: '0 auto 1.5rem'
                }}>
                  ✓
                </div>
                <h3 style={{ fontSize: '1.8rem', marginBottom: '0.75rem', fontFamily: 'var(--font-serif), Georgia, serif' }}>Message Sent</h3>
                <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.95rem', lineHeight: '1.6', fontFamily: 'var(--font-inter), sans-serif', maxWidth: '320px', margin: '0 auto 2rem' }}>
                  Thank you for reaching out. A developer or product specialist will respond to your inquiry shortly.
                </p>
                <button className="btn btn-primary" onClick={() => setSuccess(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {error && (
                  <div style={{ color: '#E11D48', fontSize: '0.85rem', fontFamily: 'var(--font-inter), sans-serif', padding: '0.75rem 1rem', backgroundColor: 'rgba(225,29,72,0.06)', borderRadius: '0.5rem', border: '1px solid rgba(225,29,72,0.1)' }}>
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="name" style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-navy)',
                      fontSize: '0.92rem',
                      fontFamily: 'var(--font-inter), sans-serif',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    className="input-focus"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-navy)',
                      fontSize: '0.92rem',
                      fontFamily: 'var(--font-inter), sans-serif',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    className="input-focus"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="companySize" style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>
                    Company Size
                  </label>
                  <select
                    id="companySize"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'var(--color-cream)',
                      color: 'var(--color-navy)',
                      fontSize: '0.92rem',
                      fontFamily: 'var(--font-inter), sans-serif',
                      outline: 'none'
                    }}
                  >
                    <option value="1-10">1 - 10 people</option>
                    <option value="11-50">11 - 50 people</option>
                    <option value="51-200">51 - 200 people</option>
                    <option value="200+">200+ people</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your project..."
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      borderRadius: '0.5rem',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      color: 'var(--color-navy)',
                      fontSize: '0.92rem',
                      fontFamily: 'var(--font-inter), sans-serif',
                      outline: 'none',
                      resize: 'vertical',
                      transition: 'border-color 0.2s'
                    }}
                    className="input-focus"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}
                >
                  {loading ? 'Sending Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>

        </div>
      </section>

      {/* Focus input border styles using standard CSS variables */}
      <style jsx global>{`
        .input-focus:focus {
          border-color: var(--color-navy) !important;
        }
      `}</style>
    </MarketingLayout>
  );
}
