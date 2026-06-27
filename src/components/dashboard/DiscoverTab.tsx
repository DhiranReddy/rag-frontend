'use client';
import React from 'react';
import { DocumentInfo } from '@/lib/types';

interface DiscoverTabProps {
  documents: DocumentInfo[];
  onTriggerPrompt: (prompt: string) => void;
}

export default function DiscoverTab({
  documents,
  onTriggerPrompt,
}: DiscoverTabProps) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem', height: '100%' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif)', margin: 0 }}>
          Discover Document Insights
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.25rem' }}>
          Explore semantic insights and extract highlights from your documents.
        </p>
      </div>

      {/* Quick Suggestions */}
      <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Extract Key Topics</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
        {[
          { title: "Summarize Insights", query: "Summarize key insights of my files in 5 bullet points", desc: "Get a high-level summary overview of all indexed document resources." },
          { title: "Extract Metrics", query: "Extract every key numeric metric mentioned", desc: "List and extract all dates, statistics, percentages, and metrics." },
          { title: "Identify Assumptions", query: "Identify and list the core assumptions", desc: "Find explicit or implicit design choices and baseline assumptions." },
          { title: "Primary Conclusions", query: "Summarize the primary conclusions or findings", desc: "Review major findings and ultimate conclusions of the documents." }
        ].map((card, i) => (
          <div
            key={i}
            onClick={() => onTriggerPrompt(card.query)}
            style={{
              padding: '1.25rem 1.5rem',
              backgroundColor: 'rgba(255,255,255,0.5)',
              border: '1px solid var(--color-border)',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              transition: 'transform 0.15s, border-color 0.15s',
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-navy)', margin: 0, fontFamily: 'var(--font-inter), sans-serif', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              {card.title}
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.4rem', lineHeight: '1.5' }}>
              {card.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Document Index Overview */}
      <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Knowledge Index Breakdown</h3>
      <div style={{ backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem', padding: '1.5rem' }}>
        {documents.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', margin: 0, fontFamily: 'var(--font-inter), sans-serif' }}>
            No documents loaded. Go to the Library tab to index files.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {documents.map((doc, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderBottom: idx === documents.length - 1 ? 'none' : '1px solid var(--color-border)', paddingBottom: idx === documents.length - 1 ? 0 : '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-navy)', fontFamily: 'var(--font-mono), monospace' }}>{doc.filename}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>{doc.chunks} chunks</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                  <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>RAG Context</span>
                  <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Vectorized</span>
                  <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: '#10B981', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 500 }}>Active</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
