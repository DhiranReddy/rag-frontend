'use client';
import { DashboardProvider, useDashboard } from '@/context/DashboardContext';
import Sidebar from '@/components/dashboard/Sidebar';
import ChatTab from '@/components/dashboard/ChatTab';
import LibraryTab from '@/components/dashboard/LibraryTab';
import DiscoverTab from '@/components/dashboard/DiscoverTab';
import SettingsTab from '@/components/dashboard/SettingsTab';
import DeleteConfirmModal from '@/components/dashboard/DeleteConfirmModal';
import { clearAuth } from '@/lib/auth';

const SUPPORTED_EXTENSIONS = [".txt", ".pdf", ".docx", ".csv", ".html", ".htm", ".md"];

function DashboardContent() {
  const {
    ready,
    user,
    activeTab,
    setActiveTab,
    documents,
    loadingDocs,
    uploading,
    fileInputRef,
    handleUploadFiles,
    threads,
    activeThreadId,
    setActiveThreadId,
    activeThread,
    inputValue,
    setInputValue,
    querying,
    handleQuery,
    handleNewConversation,
    handleDeleteThread,
    exportConversation,
    handleTriggerPromptDiscover,
    docToDelete,
    setDocToDelete,
    handleDeleteDocConfirmed,
    toast,
    uploadQueue,
    setUploadQueue,
    isDraggingGlobal,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    usageData,
    upgrading,
    handleUpgradeToPro,
    showToast,
    temperature,
    setTemperature,
    topK,
    setTopK,
    profileName,
    setProfileName,
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    savingProfile,
    handleSaveProfile,
  } = useDashboard();

  if (!ready || !user) return null;

  return (
    <div 
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{ height: '100vh', overflow: 'hidden', display: 'flex', backgroundColor: 'var(--color-cream)' }}
    >
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        multiple
        accept={SUPPORTED_EXTENSIONS.join(',')}
        onChange={(e) => {
          if (e.target.files) handleUploadFiles(e.target.files);
        }}
      />

      {/* Sidebar Panel */}
      <Sidebar />

      {/* Render Active Tab */}
      {activeTab === 'Chat' && (
        <ChatTab />
      )}

      {activeTab === 'Library' && (
        <LibraryTab />
      )}

      {activeTab === 'Discover' && (
        <DiscoverTab />
      )}

      {activeTab === 'Settings' && (
        <SettingsTab />
      )}

      {/* Floating toast alerts */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: uploadQueue.length > 0 ? '18rem' : '2rem',
          right: '2rem',
          backgroundColor: toast.type === 'success' ? 'var(--color-navy)' : '#EF4444',
          color: 'white',
          padding: '0.75rem 1.25rem',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          zIndex: 1000,
          fontSize: '0.85rem',
          fontFamily: 'var(--font-inter), sans-serif',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'slideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          {toast.type === 'success' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          )}
          {toast.message}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {docToDelete && (
        <DeleteConfirmModal
          filename={docToDelete}
          onClose={() => setDocToDelete(null)}
          onConfirm={handleDeleteDocConfirmed}
        />
      )}

      {/* Upload Queue Manager Floating Panel */}
      {uploadQueue.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '320px',
          backgroundColor: 'var(--color-cream)',
          border: '1px solid var(--color-border)',
          borderRadius: '0.75rem',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          zIndex: 1500,
          fontFamily: 'var(--font-inter), sans-serif',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          {/* Header */}
          <div style={{
            padding: '0.75rem 1rem',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.02)'
          }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Upload Activity ({uploadQueue.filter(q => q.status === 'uploading' || q.status === 'queued').length} active)
            </span>
            <button
              onClick={() => setUploadQueue([])}
              title="Clear all completed/failed"
              disabled={uploadQueue.some(q => q.status === 'uploading' || q.status === 'queued')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-navy-dim)',
                cursor: uploadQueue.some(q => q.status === 'uploading' || q.status === 'queued') ? 'default' : 'pointer',
                opacity: uploadQueue.some(q => q.status === 'uploading' || q.status === 'queued') ? 0.3 : 0.7,
                fontSize: '0.7rem',
                fontWeight: 500,
              }}
            >
              Clear
            </button>
          </div>

          {/* List */}
          <div style={{ maxHeight: '240px', overflowY: 'auto', padding: '0.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {uploadQueue.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '0.5rem',
                    borderRadius: '0.4rem',
                    backgroundColor: 'rgba(255,255,255,0.4)',
                    border: '1px solid rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem', gap: '0.5rem' }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      color: 'var(--color-navy)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontFamily: 'var(--font-mono), monospace',
                      flex: 1
                    }}>
                      {item.filename}
                    </span>
                    <span style={{ fontSize: '0.67rem', fontWeight: 600, color: item.status === 'failed' ? '#EF4444' : item.status === 'completed' ? '#10B981' : 'var(--color-navy-dim)' }}>
                      {item.status === 'queued' && 'Queued'}
                      {item.status === 'uploading' && `${item.progress}%`}
                      {item.status === 'completed' && 'Ready'}
                      {item.status === 'failed' && 'Error'}
                    </span>
                  </div>

                  {/* Progress Bar Container */}
                  <div style={{ width: '100%', height: '3px', backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${item.progress}%`,
                      height: '100%',
                      backgroundColor: item.status === 'failed' ? '#EF4444' : item.status === 'completed' ? '#10B981' : 'var(--color-navy)',
                      transition: 'width 0.2s ease-out',
                    }} />
                  </div>

                  {item.error && (
                    <div style={{ fontSize: '0.63rem', color: '#EF4444', marginTop: '0.2rem', lineHeight: 1.25 }}>
                      {item.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Global Drag and Drop Overlay */}
      {isDraggingGlobal && (
        <div
          onDragLeave={handleDragLeave}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 30, 46, 0.4)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'fadeIn 0.2s ease-out',
            pointerEvents: 'auto',
          }}
        >
          <div
            style={{
              border: '2.5px dashed var(--color-border)',
              backgroundColor: 'var(--color-cream)',
              padding: '3rem 5rem',
              borderRadius: '1rem',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              maxWidth: '480px',
              width: '90%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem',
              pointerEvents: 'none',
            }}
          >
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(28, 30, 46, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-navy)',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 12V3m0 0L8 7m4-4 4 4"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6"/></svg>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: 'var(--color-navy)', margin: 0 }}>Drop files to upload</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', margin: 0, lineHeight: 1.45 }}>
              Release your PDFs or Markdown documents here to add them to your semantic search library.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
