'use client';
import React, { useState } from 'react';
import { DocumentInfo } from '@/lib/types';

interface LibraryTabProps {
  documents: DocumentInfo[];
  loadingDocs: boolean;
  uploading: boolean;
  onDeleteDoc: (filename: string) => void;
  onTriggerFileUpload: () => void;
  onUploadFiles: (files: FileList) => void;
}

export default function LibraryTab({
  documents,
  loadingDocs,
  uploading,
  onDeleteDoc,
  onTriggerFileUpload,
  onUploadFiles,
}: LibraryTabProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif)', margin: 0 }}>
            Knowledge Base Library
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.25rem' }}>
            Manage documents loaded into your semantic search memory.
          </p>
        </div>
        <button
          onClick={onTriggerFileUpload}
          disabled={uploading}
          style={{
            backgroundColor: 'var(--color-navy)',
            color: 'var(--color-cream)',
            border: 'none',
            borderRadius: '9999px',
            padding: '0.6rem 1.25rem',
            fontSize: '0.82rem',
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            fontFamily: 'var(--font-inter), sans-serif',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Upload File
        </button>
      </div>

      {/* Statistics Bento Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2.5rem' }}>
        <div style={{ padding: '1.25rem', backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem' }}>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Total Documents</span>
          <h3 style={{ fontSize: '2.25rem', color: 'var(--color-navy)', marginTop: '0.25rem', marginBottom: 0 }}>{documents.length}</h3>
        </div>
        <div style={{ padding: '1.25rem', backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem' }}>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Total Chunks</span>
          <h3 style={{ fontSize: '2.25rem', color: 'var(--color-navy)', marginTop: '0.25rem', marginBottom: 0 }}>
            {documents.reduce((acc, d) => acc + d.chunks, 0)}
          </h3>
        </div>
        <div style={{ padding: '1.25rem', backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem' }}>
          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>RAG Store Backend</span>
          <h3 style={{ fontSize: '1.25rem', color: '#10B981', marginTop: '0.5rem', marginBottom: 0, fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10B981' }} />
            Online
          </h3>
        </div>
      </div>

      {/* Main Library Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Document List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Indexed Documents</h3>
          
          {loadingDocs && documents.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px solid var(--color-border)', borderRadius: '0.75rem', backgroundColor: 'rgba(255,255,255,0.2)' }}>
              <div style={{ width: 24, height: 24, margin: '0 auto 0.5rem', borderRadius: '50%', border: '2px solid var(--color-navy-dim)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>Loading indexed files...</p>
            </div>
          ) : documents.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed var(--color-border)', borderRadius: '0.75rem', backgroundColor: 'rgba(255,255,255,0.2)' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="1.5" style={{ marginBottom: '0.75rem', opacity: 0.6 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>Your document library is empty.</p>
            </div>
          ) : (
            documents.map((doc, idx) => (
              <div
                key={idx}
                style={{
                  padding: '1.1rem 1.4rem',
                  backgroundColor: 'rgba(255,255,255,0.5)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                  <div style={{ color: 'var(--color-navy-dim)' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--color-navy)', fontWeight: 500, fontFamily: 'var(--font-mono), monospace', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {doc.filename}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', marginTop: '0.2rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                      {doc.chunks} vector chunk{doc.chunks === 1 ? '' : 's'} · status: <span style={{ color: '#10B981', fontWeight: 500 }}>indexed</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteDoc(doc.filename)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#EF4444',
                    cursor: 'pointer',
                    padding: '0.4rem',
                    borderRadius: '0.4rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.15s',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Large Dropzone Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Index New Content</h3>
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={onTriggerFileUpload}
            style={{
              padding: '2.5rem 1.5rem',
              border: isDragging ? '2.5px dashed var(--color-navy)' : '1.5px dashed var(--color-border)',
              borderRadius: '0.75rem',
              textAlign: 'center',
              backgroundColor: isDragging ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.2)',
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease-in-out',
            }}
          >
            {uploading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 26, height: 26, borderRadius: '50%', border: '2px solid var(--color-navy)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                <div style={{ fontSize: '0.85rem', color: 'var(--color-navy)', fontWeight: 500, fontFamily: 'var(--font-inter), sans-serif' }}>Uploading...</div>
              </div>
            ) : (
              <>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="1.75" style={{ margin: '0 auto 0.75rem', opacity: 0.6 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-navy)', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>
                  Drag & Drop Files Here
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--color-navy-dim)', marginTop: '0.4rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                  Or click to browse storage
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--color-navy-dim)', marginTop: '0.75rem', fontFamily: 'var(--font-inter), sans-serif', opacity: 0.7 }}>
                  Supported formats: PDF, DOCX, TXT, CSV, MD
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
