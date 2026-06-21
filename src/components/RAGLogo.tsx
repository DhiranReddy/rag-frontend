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
  return (
    <div className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', ...style }}>
      {/* Rounded square icon matching reference site */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.28),
          backgroundColor: dark ? 'rgba(255,255,255,0.15)' : 'var(--color-navy)',
          color: dark ? 'rgba(255,255,255,0.9)' : 'var(--color-white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-serif), Georgia, serif',
          fontStyle: 'italic',
          fontWeight: 400,
          fontSize: size * 0.5,
          flexShrink: 0,
          boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.15)',
        }}
      >
        A
      </div>
      {showText && (
        <span
          style={{
            fontFamily: 'var(--font-serif), Georgia, serif',
            fontWeight: 400,
            fontSize: '1.15rem',
            color: dark ? 'rgba(255,255,255,0.9)' : 'var(--color-navy)',
            whiteSpace: 'nowrap',
            letterSpacing: '0.01em',
          }}
        >
          {textText}
        </span>
      )}
    </div>
  );
}
