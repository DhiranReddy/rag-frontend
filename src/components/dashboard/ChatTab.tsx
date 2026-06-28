'use client';
import React, { useRef, useEffect } from 'react';
import { ChatThread, DocumentInfo } from '@/lib/types';

interface ChatTabProps {
  activeThread: ChatThread | null;
  documents: DocumentInfo[];
  documentsCount: number;
  querying: boolean;
  inputValue: string;
  setInputValue: (val: string) => void;
  onSendQuery: (text: string) => void;
  onTriggerFileUpload: () => void;
  onDeleteDoc: (filename: string) => void;
  uploading: boolean;
  onExportConversation: () => void;
  showToast?: (message: string, type?: 'success' | 'error') => void;
}

function parseInline(str: string): React.ReactNode[] {
  // Parse bold **text**
  const parts = str.split(/(\*\*[^*]+\*\*)/g);
  return parts.flatMap((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return [<strong key={`b-${idx}`} style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{part.slice(2, -2)}</strong>];
    }
    // Parse italic *text*
    const subparts = part.split(/(\*[^*]+\*)/g);
    return subparts.flatMap((subpart, sIdx) => {
      if (subpart.startsWith('*') && subpart.endsWith('*')) {
        return [<em key={`i-${idx}-${sIdx}`}>{subpart.slice(1, -1)}</em>];
      }
      // Parse inline code `code`
      const codeParts = subpart.split(/(`[^`]+`)/g);
      return codeParts.map((codePart, cIdx) => {
        if (codePart.startsWith('`') && codePart.endsWith('`')) {
          return (
            <code 
              key={`c-${idx}-${sIdx}-${cIdx}`} 
              style={{ 
                backgroundColor: 'rgba(0,0,0,0.06)', 
                padding: '0.15rem 0.35rem', 
                borderRadius: '0.25rem', 
                fontFamily: 'var(--font-mono), monospace', 
                fontSize: '0.85em',
                color: 'var(--color-navy)'
              }}
            >
              {codePart.slice(1, -1)}
            </code>
          );
        }
        return codePart;
      });
    });
  });
}

function renderMessageText(text: string) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // 1. Code block parser
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      
      elements.push(
        <pre 
          key={`code-${i}`} 
          style={{ 
            backgroundColor: 'rgba(0,0,0,0.05)', 
            border: '1px solid var(--color-border)',
            padding: '1rem', 
            borderRadius: '0.5rem', 
            fontFamily: 'var(--font-mono), monospace', 
            fontSize: '0.82rem',
            overflowX: 'auto',
            marginBottom: '0.85rem',
            lineHeight: '1.4'
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }
    
    // 2. Table parser
    const isTableHeader = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
    const isDividerLine = (str: string) => {
      const s = str.trim();
      return s.startsWith('|') && s.endsWith('|') && /^[|:\-\s]+$/.test(s);
    };
    
    if (isTableHeader && i + 1 < lines.length && isDividerLine(lines[i + 1])) {
      const headers = trimmed.split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
      i += 2; // Skip header and divider
      
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowCells = lines[i].trim().split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
        rows.push(rowCells);
        i++;
      }
      
      elements.push(
        <div key={`table-wrapper-${i}`} style={{ overflowX: 'auto', marginBottom: '1.25rem', marginTop: '0.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', border: '1px solid var(--color-border)' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(0,0,0,0.04)', borderBottom: '2px solid var(--color-border)' }}>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} style={{ padding: '0.6rem 0.8rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-navy)', borderRight: '1px solid var(--color-border-light)' }}>
                    {parseInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} style={{ borderBottom: '1px solid var(--color-border-light)', backgroundColor: rIdx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)' }}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} style={{ padding: '0.55rem 0.8rem', borderRight: '1px solid var(--color-border-light)', color: 'var(--color-navy)' }}>
                      {parseInline(cell || '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    
    // 3. Unordered list parser
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        const itemTrimmed = lines[i].trim();
        const content = itemTrimmed.substring(2);
        const leadSpaces = lines[i].length - lines[i].trimStart().length;
        const isNested = leadSpaces >= 2;
        
        items.push(
          <li 
            key={`li-uo-${i}`} 
            style={{ 
              marginBottom: '0.35rem', 
              marginLeft: isNested ? '1.5rem' : '0.5rem', 
              listStyleType: isNested ? 'circle' : 'disc' 
            }}
          >
            {parseInline(content)}
          </li>
        );
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ marginBottom: '0.85rem', paddingLeft: '1.25rem' }}>
          {items}
        </ul>
      );
      continue;
    }
    
    // 4. Ordered list parser
    const isOrderedItem = /^\d+\.\s+/.test(trimmed);
    if (isOrderedItem) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemTrimmed = lines[i].trim();
        const match = itemTrimmed.match(/^(\d+)\.\s+(.*)/);
        if (match) {
          const content = match[2];
          const leadSpaces = lines[i].length - lines[i].trimStart().length;
          const isNested = leadSpaces >= 2;
          
          items.push(
            <li 
              key={`li-o-${i}`} 
              style={{ 
                marginBottom: '0.35rem', 
                marginLeft: isNested ? '1.5rem' : '0.5rem',
                listStyleType: 'decimal'
              }}
            >
              {parseInline(content)}
            </li>
          );
        }
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ marginBottom: '0.85rem', paddingLeft: '1.25rem' }}>
          {items}
        </ol>
      );
      continue;
    }
    
    // 5. Blockquote parser
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().substring(1).trim());
        i++;
      }
      elements.push(
        <blockquote 
          key={`quote-${i}`} 
          style={{ 
            borderLeft: '3px solid var(--color-border)', 
            paddingLeft: '1rem', 
            color: 'var(--color-navy-dim)', 
            fontStyle: 'italic',
            margin: '0.5rem 0 0.85rem 0'
          }}
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx} style={{ marginBottom: '0.3rem' }}>
              {parseInline(ql)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }
    
    // 6. Horizontal rule
    if (trimmed === '---' || trimmed === '***') {
      elements.push(
        <hr key={`hr-${i}`} style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1rem 0' }} />
      );
      i++;
      continue;
    }
    
    // 7. Headings
    if (trimmed.startsWith('#')) {
      let level = 0;
      while (level < trimmed.length && trimmed[level] === '#') {
        level++;
      }
      const content = trimmed.substring(level).trim();
      const fontSize = level === 1 ? '1.45rem' : level === 2 ? '1.25rem' : level === 3 ? '1.05rem' : '0.92rem';
      
      elements.push(
        <div 
          key={`h-${i}`} 
          style={{ 
            fontSize, 
            fontWeight: 600, 
            marginTop: '1rem', 
            marginBottom: '0.45rem', 
            fontFamily: 'var(--font-serif), serif',
            color: 'var(--color-navy)'
          }}
        >
          {parseInline(content)}
        </div>
      );
      i++;
      continue;
    }
    
    // 8. Empty lines
    if (trimmed === '') {
      elements.push(<div key={`spacer-${i}`} style={{ height: '0.4rem' }} />);
      i++;
      continue;
    }
    
    // 9. Standard paragraph
    elements.push(
      <p key={`p-${i}`} style={{ marginBottom: '0.65rem', lineHeight: '1.6' }}>
        {parseInline(line)}
      </p>
    );
    i++;
  }
  
  return <div style={{ fontSize: '0.9rem' }}>{elements}</div>;
}

export default function ChatTab({
  activeThread,
  documents,
  documentsCount,
  querying,
  inputValue,
  setInputValue,
  onSendQuery,
  onTriggerFileUpload,
  onDeleteDoc,
  uploading,
  onExportConversation,
  showToast,
}: ChatTabProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [hoveredDoc, setHoveredDoc] = React.useState<string | null>(null);
  const [previewFile, setPreviewFile] = React.useState<{ filename: string; citationText?: string } | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, querying]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '58px';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${Math.min(scrollHeight, 160)}px`;
    }
  }, [inputValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !querying) {
      onSendQuery(inputValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ===== MAIN CHAT AREA ===== */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflow: 'hidden', height: '100%' }}>
      {/* Subtle Top Glow */}
      <div style={{ position: 'absolute', top: '-80px', left: '15%', right: '15%', height: '120px', background: 'radial-gradient(ellipse at center, rgba(37,99,235,0.12) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0, pointerEvents: 'none' }} />

      {/* Header */}
      <header style={{ padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h2 style={{ fontSize: '1rem', color: 'var(--color-navy)', margin: 0, fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600 }}>
            {activeThread?.title || 'New conversation'}
          </h2>
          {activeThread && activeThread.messages.length > 0 && (
            <button
              onClick={onExportConversation}
              title="Export Conversation as Markdown"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-navy-dim)',
                cursor: 'pointer',
                padding: '0.25rem',
                display: 'inline-flex',
                alignItems: 'center',
                opacity: 0.6,
                borderRadius: '0.25rem',
                transition: 'background 0.15s, opacity 0.15s',
              }}
              onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'; }}
              onMouseOut={(e) => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
          )}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-inter), sans-serif' }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: querying ? '#EAB308' : '#22C55E' }} />
          Atlas · {querying ? 'Thinking...' : 'Connected'}
        </div>
      </header>

      {/* Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
        {!activeThread || activeThread.messages.length === 0 ? (
          /* EMPTY STATE */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 2rem' }}>
            <div style={{ marginBottom: '1.25rem', opacity: 0.7 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-serif)', color: 'var(--color-navy)', marginBottom: '0.75rem', textAlign: 'center', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              What shall we read today?
            </h1>
            <p style={{ color: 'var(--color-navy-dim)', marginBottom: '2.5rem', textAlign: 'center', maxWidth: '380px', fontFamily: 'var(--font-inter), sans-serif', fontSize: '0.9rem', lineHeight: '1.65', fontWeight: 400 }}>
              {documentsCount === 0 ? 
                "Upload files to your Knowledge Base library on the right to start querying documents." :
                "Ask a question or request a summary across your indexed reading room."
              }
            </p>

            {documentsCount > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', maxWidth: '580px', width: '100%' }}>
                {[
                  'Summarize key insights of my files in 5 bullet points',
                  'Extract every key numeric metric mentioned',
                  'Identify and list the core assumptions',
                  'Summarize the primary conclusions or findings'
                ].map((prompt, i) => (
                  <div
                    key={i}
                    onClick={() => onSendQuery(prompt)}
                    style={{
                      padding: '1.1rem 1.25rem',
                      backgroundColor: 'rgba(255,255,255,0.6)',
                      border: '1px solid rgba(0,0,0,0.08)',
                      borderRadius: '0.75rem',
                      fontSize: '0.85rem',
                      color: 'var(--color-navy)',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'border-color 0.15s, box-shadow 0.15s',
                      fontFamily: 'var(--font-inter), sans-serif',
                      fontWeight: 400,
                      lineHeight: '1.5',
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.18)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.07)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.08)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}
                  >
                    {prompt}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ACTIVE CHAT STATE */
          <div style={{ flex: 1, padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {activeThread.messages.map((m, i) => {
              const isUser = m.role === 'user';
              return (
                <div
                  key={i}
                  style={{
                    maxWidth: '760px',
                    margin: '0 auto',
                    width: '100%',
                    display: 'flex',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                    gap: '0.75rem'
                  }}
                >
                  {!isUser && (
                    <div style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-navy)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontSize: '0.75rem',
                      fontFamily: 'var(--font-serif), Georgia, serif',
                      fontStyle: 'italic'
                    }}>
                      A
                    </div>
                  )}
                  
                  <div style={{
                    backgroundColor: isUser ? 'rgba(0,0,0,0.04)' : 'transparent',
                    padding: isUser ? '0.85rem 1.25rem' : '0',
                    borderRadius: isUser ? '1rem' : '0',
                    borderBottomRightRadius: isUser ? '0.2rem' : '0',
                    maxWidth: isUser ? '75%' : '100%',
                    color: 'var(--color-navy)',
                    fontSize: '0.9rem',
                    lineHeight: '1.7',
                    fontFamily: 'var(--font-inter), sans-serif',
                    fontWeight: 400
                  }}>
                    <div>{renderMessageText(m.text)}</div>
                    
                    {!isUser && m.sources && m.sources.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                        {m.sources.map((src, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => setPreviewFile({ filename: src, citationText: m.text })}
                            title={`Click to preview ${src}`}
                            style={{
                              padding: '0.2rem 0.6rem',
                              border: '1px solid rgba(0,0,0,0.1)',
                              borderRadius: '9999px',
                              fontSize: '0.72rem',
                              color: 'var(--color-navy-dim)',
                              backgroundColor: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer',
                              fontFamily: 'var(--font-mono), monospace',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = 'var(--color-navy)';
                              e.currentTarget.style.color = 'var(--color-navy)';
                              e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.02)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(0,0,0,0.1)';
                              e.currentTarget.style.color = 'var(--color-navy-dim)';
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                            {src.length > 20 ? src.substring(0, 17) + '...' : src}
                          </button>
                        ))}
                      </div>
                    )}

                    {!isUser && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                        {m.processingTime !== undefined && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', opacity: 0.7 }}>
                            Time: {m.processingTime.toFixed(2)}s
                          </span>
                        )}
                        {m.confidence !== undefined && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', opacity: 0.7 }}>
                            Confidence: {(m.confidence * 100).toFixed(0)}%
                          </span>
                        )}
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(m.text);
                            if (showToast) {
                              showToast('Copied answer to clipboard!', 'success');
                            } else {
                              alert('Copied to clipboard');
                            }
                          }}
                          title="Copy answer to clipboard"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--color-navy-dim)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            fontSize: '0.7rem',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            marginLeft: 'auto',
                            opacity: 0.6,
                            transition: 'opacity 0.15s, background-color 0.15s, color 0.15s',
                            fontFamily: 'var(--font-inter), sans-serif',
                            fontWeight: 500,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.04)';
                            e.currentTarget.style.color = 'var(--color-navy)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '0.6';
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = 'var(--color-navy-dim)';
                          }}
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                          Copy
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            
            {querying && (
              <div style={{ maxWidth: '760px', margin: '0 auto', width: '100%', display: 'flex', gap: '0.75rem' }}>
                <div style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-navy)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-serif), Georgia, serif',
                  fontStyle: 'italic'
                }}>
                  A
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0.5rem 0' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out 0.2s' }} />
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out 0.4s' }} />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div style={{ padding: '1.25rem 2rem 1.75rem', maxWidth: '860px', margin: '0 auto', width: '100%', zIndex: 10 }}>
        <form onSubmit={handleSubmit} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <textarea
            ref={textareaRef}
            placeholder={documentsCount === 0 ? "Upload documents first to start querying..." : "Ask Atlas about your documents…"}
            value={inputValue}
            disabled={documentsCount === 0 || querying}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: '100%',
              padding: '1.1rem 4.5rem 1.1rem 1.4rem',
              borderRadius: '0.875rem',
              border: '1px solid rgba(0,0,0,0.1)',
              backgroundColor: documentsCount === 0 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.7)',
              fontSize: '0.9rem',
              color: 'var(--color-navy)',
              outline: 'none',
              boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
              resize: 'none',
              height: '58px',
              lineHeight: '1.5',
              fontFamily: 'var(--font-inter), sans-serif',
              fontWeight: 400,
              transition: 'border-color 0.15s, box-shadow 0.15s',
            }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--color-navy)'; e.target.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.boxShadow = '0 2px 16px rgba(0,0,0,0.05)'; }}
          />
          
          <button
            type="button"
            onClick={onTriggerFileUpload}
            title="Upload files"
            disabled={uploading}
            style={{ position: 'absolute', right: '3.25rem', background: 'none', border: 'none', color: 'var(--color-navy-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: uploading ? 0.4 : 0.6 }}
          >
            {uploading ? (
              <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid var(--color-navy-dim)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
            )}
          </button>
          
          <button
            type="submit"
            disabled={!inputValue.trim() || querying}
            style={{
              position: 'absolute',
              right: '0.75rem',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: (inputValue.trim() && !querying) ? 'var(--color-navy)' : 'rgba(0,0,0,0.06)',
              border: 'none',
              color: (inputValue.trim() && !querying) ? 'white' : 'var(--color-navy-dim)',
              cursor: (inputValue.trim() && !querying) ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s'
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          </button>
        </form>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.6rem', padding: '0 0.25rem', fontSize: '0.72rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>
          <span>{documentsCount} document{documentsCount === 1 ? '' : 's'} in context</span>
          <span><span style={{ opacity: 0.6 }}>Enter to send</span> <span style={{ margin: '0 0.35rem', opacity: 0.4 }}>·</span> <span style={{ opacity: 0.6 }}>Shift + Enter for newline</span></span>
        </div>
      </div>
      </div>

      {/* ===== PREVIEW DRAWER — Citations & Chunks ===== */}
      {previewFile && (
        <div style={{
          width: '320px',
          flexShrink: 0,
          borderLeft: '1px solid rgba(0,0,0,0.07)',
          backgroundColor: 'var(--color-cream)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          animation: 'slideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          {/* Header */}
          <div style={{
            height: '61.5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(0,0,0,0.05)',
            padding: '0 1rem',
            flexShrink: 0
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Document Preview
            </span>
            <button
              onClick={() => setPreviewFile(null)}
              title="Close preview"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-navy-dim)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                borderRadius: '4px',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          {/* Body Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600, marginBottom: '0.25rem' }}>FILE NAME</div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-navy)', wordBreak: 'break-all', fontFamily: 'var(--font-mono), monospace' }}>{previewFile.filename}</div>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600, marginBottom: '0.5rem' }}>CITATION CONTEXT</div>
              <div style={{
                flex: 1,
                backgroundColor: 'rgba(255,255,255,0.4)',
                border: '1px solid var(--color-border-light)',
                borderRadius: '0.5rem',
                padding: '0.85rem',
                fontSize: '0.8rem',
                lineHeight: 1.5,
                color: 'var(--color-navy)',
                fontStyle: 'italic',
                fontFamily: 'var(--font-inter), sans-serif',
                position: 'relative',
                overflowY: 'auto'
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', backgroundColor: 'var(--color-navy)' }} />
                {previewFile.citationText || "No context citation available."}
              </div>
            </div>

            {/* Simulated Page View */}
            <div style={{ padding: '0.75rem', border: '1px solid var(--color-border-light)', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.2)' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.5rem' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                Document Info
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--color-navy-dim)', margin: 0, lineHeight: 1.4 }}>
                This chunk was semantically matched against your library&apos;s indexed content context.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ===== RIGHT PANEL — Knowledge Base ===== */}
      <div style={{
        width: '252px',
        flexShrink: 0,
        borderLeft: '1px solid rgba(0,0,0,0.07)',
        backgroundColor: 'var(--color-cream)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
        padding: '0 0.75rem 1.25rem',
      }}>
        {/* Panel header (height and alignment matches ChatTab header) */}
        <div style={{
          height: '61.5px',
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
          marginBottom: '1rem',
          padding: '0 0.5rem',
        }}>
          <h3 style={{
            fontSize: '0.65rem',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: 'var(--color-navy-dim)',
            margin: 0,
            fontFamily: 'var(--font-inter), sans-serif',
            fontWeight: 600
          }}>
            Knowledge Base
          </h3>
        </div>

        {/* Document list */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {documents.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '3rem', opacity: 0.5, paddingLeft: '0.5rem', paddingRight: '0.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="1.5" style={{ margin: '0 auto 0.6rem', display: 'block' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', lineHeight: 1.45 }}>No files indexed yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
              {documents.map((doc, i) => {
                const isHovered = hoveredDoc === doc.filename;
                return (
                  <div
                    key={i}
                    onMouseEnter={() => setHoveredDoc(doc.filename)}
                    onMouseLeave={() => setHoveredDoc(null)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '0.5rem',
                      backgroundColor: isHovered ? 'rgba(0,0,0,0.03)' : 'transparent',
                      position: 'relative',
                      transition: 'background 0.15s',
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="1.75" style={{ flexShrink: 0 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-navy)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'var(--font-mono), monospace' }}>
                        {doc.filename}
                      </div>
                      <div style={{ fontSize: '0.67rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.02rem' }}>
                        {doc.chunks} chunk{doc.chunks === 1 ? '' : 's'}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteDoc(doc.filename)}
                      title="Remove document"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '2px',
                        color: '#EF4444',
                        opacity: isHovered ? 0.8 : 0,
                        transition: 'opacity 0.15s, color 0.15s',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#DC2626'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#EF4444'}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Button Section */}
        <div style={{ paddingTop: '0.75rem', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'center' }}>
          <button
            onClick={onTriggerFileUpload}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '0.6rem 1rem',
              fontSize: '0.8rem',
              fontWeight: 500,
              borderRadius: '9999px',
              border: 'none',
              backgroundColor: 'var(--color-navy)',
              color: 'var(--color-cream)',
              cursor: uploading ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-inter), sans-serif',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'background-color 0.2s, color 0.2s',
              opacity: uploading ? 0.5 : 1,
            }}
            onMouseEnter={(e) => { if (!uploading) { e.currentTarget.style.backgroundColor = 'var(--color-navy-hover)'; e.currentTarget.style.color = 'var(--color-white)'; }}}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-navy)'; e.currentTarget.style.color = 'var(--color-cream)'; }}
          >
            {uploading ? (
              <><div style={{ width: 12, height: 12, borderRadius: '50%', border: '1.5px solid var(--color-cream)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} /> Uploading...</>
            ) : (
              <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add document</>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}
