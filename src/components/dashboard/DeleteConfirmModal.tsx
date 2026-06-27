'use client';
import React from 'react';

interface DeleteConfirmModalProps {
  filename: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmModal({
  filename,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      animation: 'fadeIn 0.2s ease-out',
    }}>
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        borderRadius: '1rem',
        width: '90%',
        maxWidth: '420px',
        padding: '1.5rem 1.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        transform: 'scale(1)',
        animation: 'modalScale 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: '#EF4444',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </div>
          <h3 style={{
            fontSize: '1.1rem',
            fontWeight: 600,
            color: 'var(--color-navy)',
            margin: 0,
            fontFamily: 'var(--font-inter), sans-serif'
          }}>Delete Document</h3>
        </div>

        <div>
          <p style={{
            fontSize: '0.88rem',
            color: 'var(--color-navy-dim)',
            lineHeight: '1.5',
            margin: 0,
            fontFamily: 'var(--font-inter), sans-serif'
          }}>
            Are you sure you want to delete <strong style={{ color: 'var(--color-navy)', wordBreak: 'break-all' }}>&ldquo;{filename}&rdquo;</strong>?
          </p>
          <p style={{
            fontSize: '0.8rem',
            color: '#EF4444',
            marginTop: '0.6rem',
            margin: '0.6rem 0 0 0',
            fontWeight: 500,
            fontFamily: 'var(--font-inter), sans-serif'
          }}>
            Warning: This will permanently remove the file from storage and erase all associated vector chunks. This cannot be undone.
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.25rem' }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border)',
              backgroundColor: 'white',
              color: 'var(--color-navy)',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background-color 0.15s',
              fontFamily: 'var(--font-inter), sans-serif'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              border: 'none',
              backgroundColor: '#EF4444',
              color: 'white',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background-color 0.15s',
              fontFamily: 'var(--font-inter), sans-serif'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#EF4444'}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
