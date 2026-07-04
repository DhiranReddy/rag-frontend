'use client';
import React from 'react';

interface Props {
  className?: string;
  style?: React.CSSProperties;
  showText?: boolean;
  size?: number;
  textText?: string;
  dark?: boolean;
}

export default function RAGLogo({ className, style, showText = true, size = 28, textText = 'Atlas', dark = false }: Props) {
  // Compute SVG size ratios
  const iconSize = size;
  
  return (
    <div className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', ...style }}>
      {/* Brand Icon: Minimalist Linear Globe & Bookmark */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
      >
        {/* Globe meridians (vertical curves) */}
        <path
          d="M 12 3 C 8 7, 8 17, 12 21"
          stroke={dark ? 'rgba(255,255,255,0.45)' : 'var(--color-navy-dim, #555568)'}
          strokeWidth="1.25"
          fill="none"
        />
        <path
          d="M 12 3 C 16 7, 16 17, 12 21"
          stroke={dark ? 'rgba(255,255,255,0.45)' : 'var(--color-navy-dim, #555568)'}
          strokeWidth="1.25"
          fill="none"
        />

        {/* Globe latitudes (horizontal lines) */}
        <line
          x1="3"
          y1="12"
          x2="21"
          y2="12"
          stroke={dark ? 'rgba(255,255,255,0.45)' : 'var(--color-navy-dim, #555568)'}
          strokeWidth="1.25"
        />
        <path
          d="M 3.8 8 A 9 9 0 0 1 20.2 8"
          stroke={dark ? 'rgba(255,255,255,0.45)' : 'var(--color-navy-dim, #555568)'}
          strokeWidth="1.25"
          fill="none"
        />
        <path
          d="M 3.8 16 A 9 9 0 0 0 20.2 16"
          stroke={dark ? 'rgba(255,255,255,0.45)' : 'var(--color-navy-dim, #555568)'}
          strokeWidth="1.25"
          fill="none"
        />

        {/* Outer Globe Circle */}
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke={dark ? 'rgba(255,255,255,0.85)' : 'var(--color-navy, #1C1E2E)'}
          strokeWidth="1.75"
          fill="none"
        />

        {/* Bookmark Ribbon Tail and Body */}
        {/* Draw a subtle filled path for contrast behind the bookmark, using local styles */}
        <path
          d="M 10 3 L 14 3 L 14 17 L 12 15 L 10 17 Z"
          fill={dark ? 'var(--color-navy, #1C1E2E)' : 'var(--color-cream, #ECEAE4)'}
        />
        <path
          d="M 10 3 L 14 3 L 14 17 L 12 15 L 10 17 Z"
          stroke="#C5A880"
          strokeWidth="1.5"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Top Loop/Ribbon Thread */}
        <path
          d="M 12 3 C 12 1.5, 13 1, 12 0 C 11 1, 12 1.5, 12 3"
          stroke="#C5A880"
          strokeWidth="1.25"
          fill="none"
        />
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
          <span
            style={{
              fontFamily: 'var(--font-serif), Georgia, serif',
              fontWeight: 500,
              fontSize: size > 20 ? '1.25rem' : '1.05rem',
              color: dark ? 'rgba(255,255,255,0.9)' : 'var(--color-navy)',
              whiteSpace: 'nowrap',
              letterSpacing: '0.02em',
            }}
          >
            {textText}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-inter), sans-serif',
              fontWeight: 600,
              fontSize: size > 20 ? '0.58rem' : '0.48rem',
              color: dark ? 'rgba(255,255,255,0.5)' : 'var(--color-navy-dim, #555568)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              whiteSpace: 'nowrap',
              marginTop: '2px',
            }}
          >
            Document Interface
          </span>
        </div>
      )}
    </div>
  );
}
