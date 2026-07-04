'use client';
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/types';

interface ChatMessageItemProps {
  message: ChatMessage;
  onPreviewFile: (filename: string) => void;
  showToast?: (message: string, type?: 'success' | 'error') => void;
}

function parseInline(str: string): React.ReactNode[] {
  const parts = str.split(/(\*\*[^*]+\*\*)/g);
  return parts.flatMap((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return [<strong key={`b-${idx}`} style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{part.slice(2, -2)}</strong>];
    }
    const subparts = part.split(/(\*[^*]+\*)/g);
    return subparts.flatMap((subpart, sIdx) => {
      if (subpart.startsWith('*') && subpart.endsWith('*')) {
        return [<em key={`i-${idx}-${sIdx}`}>{subpart.slice(1, -1)}</em>];
      }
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
    
    // 1. Code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      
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
    
    // 2. Table
    const isTableHeader = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
    const isDividerLine = (str: string) => {
      const s = str.trim();
      return s.startsWith('|') && s.endsWith('|') && /^[|:\-\s]+$/.test(s);
    };
    
    if (isTableHeader && i + 1 < lines.length && isDividerLine(lines[i + 1])) {
      const headers = trimmed.split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
      i += 2;
      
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
    
    // 3. Unordered list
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
    
    // 4. Ordered list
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
    
    // 5. Blockquote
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

export default function ChatMessageItem({ message, onPreviewFile, showToast }: ChatMessageItemProps) {
  const isUser = message.role === 'user';
  const hasAnimated = useRef(false);
  const [displayedText, setDisplayedText] = useState(() => 
    (message.isNew && message.role === 'assistant') ? '' : message.text
  );

  useEffect(() => {
    if (message.isNew && message.role === 'assistant' && !hasAnimated.current) {
      hasAnimated.current = true;
      let index = 0;
      const interval = setInterval(() => {
        setDisplayedText((prev) => prev + message.text.charAt(index));
        index++;
        if (index >= message.text.length) {
          clearInterval(interval);
          message.isNew = false;
        }
      }, 12);
      return () => clearInterval(interval);
    } else {
      setDisplayedText(message.text);
    }
  }, [message]);

  return (
    <div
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
        fontWeight: 400,
        flex: isUser ? 'initial' : 1,
      }}>
        <div>{renderMessageText(displayedText)}</div>
        
        {!isUser && message.sources && message.sources.length > 0 && (
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            {message.sources.map((src, sIdx) => (
              <button
                key={sIdx}
                onClick={() => onPreviewFile(src)}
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
            {message.processingTime !== undefined && (
              <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', opacity: 0.7 }}>
                Time: {message.processingTime.toFixed(2)}s
              </span>
            )}

            <button
              onClick={() => {
                navigator.clipboard.writeText(message.text);
                if (showToast) {
                  showToast('Copied answer to clipboard!', 'success');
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
}
