'use client';
import MarketingLayout from '@/components/marketing/MarketingLayout';

export default function PrivacyPage() {
  const sections = [
    {
      title: '1. Introduction',
      content: 'Welcome to Atlas. We respect your privacy and are committed to protecting your personal data. This privacy policy describes how Atlas, an independent project run by Dhiran Reddy ("we", "us", or "our") collects, uses, and shares your data when you use the Atlas interface, APIs, and workspace environments.'
    },
    {
      title: '2. Information We Collect',
      content: 'We collect account details (name, email, authentication tokens) to manage active login sessions. When you upload files to your workspace (including PDFs, DOCX, CSV, MD, and TXT format), we extract, chunk, and index the text content. Your conversations are saved in your own browser. Your questions, recent messages and matching passages are sent to our server and an AI provider to produce each answer.'
    },
    {
      title: '3. Data Processing & Document Sandboxing',
      content: 'All documents uploaded to your account are tenant-isolated. Every search is filtered to your account. We do not use your files to train models. Passages are sent to an outside AI provider to answer your questions, and that provider has its own data policy.'
    },
    {
      title: '4. Data Retention & Deletion',
      content: 'You retain full ownership of your data. You can delete individual documents or clear entire conversation threads through the dashboard controls. When deletion is requested, the text assets, embeddings, and references are removed from our search index and file storage straight away; backups kept by hosting providers may last longer.'
    },
    {
      title: '5. Rights & Governance',
      content: 'Depending on your region, you have rights under the GDPR, CCPA, or equivalent local privacy frameworks. These include the right to access, export, modify, or erase the personal information we store. To exercise these rights, please contact our support team.'
    }
  ];

  return (
    <MarketingLayout>
      <section className="container" style={{ padding: '5rem 3rem 6rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Page Header */}
          <div style={{ marginBottom: '4rem' }}>
            <div className="section-label">Legal</div>
            <h1 style={{
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              lineHeight: '1.1',
              letterSpacing: '-0.025em',
              marginBottom: '1rem',
              color: 'var(--color-navy)',
              fontFamily: 'var(--font-serif), Georgia, serif',
            }}>
              Privacy Policy
            </h1>
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--color-navy-dim)',
              fontFamily: 'var(--font-mono), monospace'
            }}>
              Last updated: August 14, 2026
            </p>
          </div>

          {/* Legal Articles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem', fontFamily: 'var(--font-inter), sans-serif', lineHeight: '1.7', fontSize: '0.98rem', color: 'var(--color-navy)' }}>
            {sections.map((sec, idx) => (
              <div key={idx} style={{ borderBottom: '1px solid var(--color-border-light)', paddingBottom: '2.5rem' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', fontFamily: 'var(--font-serif), Georgia, serif', color: 'var(--color-navy)' }}>
                  {sec.title}
                </h3>
                <p style={{ color: 'var(--color-navy-dim)' }}>
                  {sec.content}
                </p>
              </div>
            ))}
          </div>

          {/* Contact legal */}
          <div style={{ marginTop: '4rem', padding: '2rem', backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: '0.8rem', border: '1px solid var(--color-border-light)' }}>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif), Georgia, serif' }}>Questions about our Privacy Policy?</h4>
            <p style={{ color: 'var(--color-navy-dim)', fontSize: '0.9rem', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>
              Please contact us at <a href="mailto:atlas.document.interface@gmail.com" style={{ borderBottom: '1px solid var(--color-navy)' }}>atlas.document.interface@gmail.com</a> for full privacy details or customized compliance agreements.
            </p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
