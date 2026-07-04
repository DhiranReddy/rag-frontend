'use client';
import React, { useState, useEffect } from 'react';
import RAGLogo from '@/components/RAGLogo';
import { clearAuth } from '@/lib/auth';
import { useDashboard } from '@/context/DashboardContext';

export default function Sidebar() {
  const {
    user,
    activeTab,
    setActiveTab,
    threads,
    activeThreadId,
    setActiveThreadId,
    handleNewConversation,
    handleDeleteThread,
    usageData,
    upgrading,
    handleUpgradeToPro,
  } = useDashboard();

  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredThread, setHoveredThread] = useState<string | null>(null);
  const [renderTime, setRenderTime] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('atlas_theme') as 'light' | 'dark' | null;
      const initialTheme = savedTheme || 'light';
      setTimeout(() => {
        setTheme(initialTheme);
      }, 0);
      document.documentElement.setAttribute('data-theme', initialTheme);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('atlas_theme', nextTheme);
  };

  useEffect(() => {
    const initTimer = setTimeout(() => {
      setRenderTime(Date.now());
    }, 0);
    const timer = setInterval(() => {
      setRenderTime(Date.now());
    }, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const navItems: { label: 'Chat' | 'Library' | 'Discover' | 'Settings'; icon: React.ReactNode }[] = [
    { label: 'Chat', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
    { label: 'Library', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg> },
    { label: 'Discover', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
    { label: 'Settings', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
  ];

  const handleLogout = () => {
    clearAuth();
    window.location.href = '/login';
  };

  const filteredThreads = threads.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.messages.some(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{
      width: '252px',
      borderRight: '1px solid rgba(0,0,0,0.07)',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--color-cream)',
      padding: '1.25rem 0.75rem',
      flexShrink: 0,
      height: '100%',
    }}>
      <div style={{ marginBottom: '1.75rem', padding: '0.25rem 0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <RAGLogo size={18} textText="Atlas" />
        <button
          onClick={handleNewConversation}
          title="New Conversation"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-navy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.25rem',
            borderRadius: '0.25rem',
            transition: 'background 0.15s',
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '1.5rem' }}>
        {navItems.map((item) => {
          const isActive = activeTab === item.label;
          return (
            <a
              key={item.label}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab(item.label);
              }}
              style={{
                padding: '0.55rem 0.75rem',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                color: isActive ? 'var(--color-navy)' : 'var(--color-navy-dim)',
                backgroundColor: isActive ? 'rgba(0,0,0,0.05)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                fontWeight: isActive ? 600 : 400,
                fontFamily: 'var(--font-inter), sans-serif',
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              {item.icon}
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* Conversations Thread List */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', marginBottom: '1rem' }}>
        <h3 style={{
          fontSize: '0.65rem',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: 'var(--color-navy-dim)',
          marginBottom: '0.75rem',
          padding: '0 0.5rem',
          fontFamily: 'var(--font-inter), sans-serif',
          fontWeight: 600
        }}>
          Conversations
        </h3>

        <div style={{ padding: '0 0.5rem', marginBottom: '0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <svg style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', opacity: 0.35 }} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.04)',
                border: 'none',
                borderRadius: '0.4rem',
                fontSize: '0.82rem',
                color: 'var(--color-navy)',
                paddingLeft: '2rem',
                paddingRight: '1.75rem',
                paddingTop: '0.4rem',
                paddingBottom: '0.4rem',
                outline: 'none',
                fontFamily: 'var(--font-inter), sans-serif',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                title="Clear search"
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-navy-dim)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '2px',
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', padding: '0 0.25rem' }}>
          {filteredThreads.map((thread) => {
            const isActive = thread.id === activeThreadId;
            const timeDiff = renderTime - thread.timestamp;
            let timeStr = 'Just now';
            if (timeDiff > 86400000) {
              timeStr = new Date(thread.timestamp).toLocaleDateString();
            } else if (timeDiff > 3600000) {
              const hrs = Math.floor(timeDiff / 3600000);
              timeStr = `${hrs}h ago`;
            } else if (timeDiff > 60000) {
              const mins = Math.floor(timeDiff / 60000);
              timeStr = `${mins}m ago`;
            }

            return (
              <div
                key={thread.id}
                onClick={() => setActiveThreadId(thread.id)}
                onMouseEnter={() => setHoveredThread(thread.id)}
                onMouseLeave={() => setHoveredThread(null)}
                style={{
                  padding: '0.55rem 0.5rem',
                  borderRadius: '0.4rem',
                  fontSize: '0.82rem',
                  color: isActive ? 'var(--color-navy)' : 'var(--color-navy-dim)',
                  backgroundColor: isActive ? 'rgba(0,0,0,0.04)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-inter), sans-serif',
                  transition: 'background 0.1s, color 0.1s',
                  position: 'relative',
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  overflow: 'hidden',
                  width: (hoveredThread === thread.id || isActive) ? 'calc(100% - 20px)' : '100%'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ opacity: isActive ? 0.8 : 0.4, flexShrink: 0 }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  <span style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontWeight: isActive ? 500 : 400,
                  }}>
                    {thread.title}
                  </span>
                </div>

                {(hoveredThread === thread.id || isActive) ? (
                  <button
                    onClick={(e) => handleDeleteThread(thread.id, e)}
                    title="Delete Conversation"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--color-navy-dim)',
                      opacity: 0.6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '2px',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                ) : (
                  <span style={{ fontSize: '0.68rem', color: 'rgba(0,0,0,0.3)', fontFamily: 'var(--font-mono), monospace' }}>
                    {timeStr}
                  </span>
                )}
              </div>
            );
          })}
          {filteredThreads.length === 0 && (
            <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-dim)', textAlign: 'center', padding: '1rem', fontStyle: 'italic' }}>
              No matches found
            </div>
          )}
        </div>
      </div>

      {/* Footer Profile & Utility Panel */}
      <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        
        {/* Tier status indicator / upgrade */}
        <div style={{
          padding: '0.6rem 0.75rem',
          borderRadius: '0.5rem',
          backgroundColor: usageData?.is_pro ? 'rgba(34,197,94,0.08)' : 'rgba(28,30,46,0.03)',
          border: '1px solid rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-mono), monospace', textTransform: 'uppercase' }}>
              Workspace status
            </span>
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              color: usageData?.is_pro ? '#10B981' : 'var(--color-navy-dim)',
              backgroundColor: usageData?.is_pro ? 'rgba(16,185,129,0.12)' : 'rgba(0,0,0,0.06)',
              padding: '1px 6px',
              borderRadius: '9999px',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-inter), sans-serif'
            }}>
              {usageData?.is_pro ? 'pro' : 'free'}
            </span>
          </div>

          {!usageData?.is_pro && usageData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '2px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--color-navy-dim)' }}>
                <span>Files: {usageData.uploads_used}/{usageData.uploads_limit || 5}</span>
                <span>Questions: {usageData.queries_used}/{usageData.queries_limit || 50}</span>
              </div>
              <button
                onClick={handleUpgradeToPro}
                disabled={upgrading}
                style={{
                  width: '100%',
                  marginTop: '4px',
                  padding: '0.35rem',
                  fontSize: '0.72rem',
                  borderRadius: '0.35rem',
                  border: 'none',
                  backgroundColor: 'var(--color-navy)',
                  color: 'white',
                  cursor: upgrading ? 'default' : 'pointer',
                  fontWeight: 600,
                  transition: 'background 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  fontFamily: 'var(--font-inter), sans-serif'
                }}
              >
                {upgrading ? 'Connecting...' : 'Upgrade to Pro ⚡'}
              </button>
            </div>
          )}
        </div>

        {/* User Card */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: 'var(--color-navy)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 500,
              fontSize: '0.85rem',
              flexShrink: 0,
              fontFamily: 'var(--font-serif), Georgia, serif'
            }}>
              {user?.name?.charAt(0).toUpperCase() || user?.email.charAt(0).toUpperCase() || 'U'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-navy)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'var(--font-inter), sans-serif' }}>
                {user?.name || 'Workspace Account'}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'var(--font-inter), sans-serif' }}>
                {user?.email}
              </span>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-navy-dim)',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '0.25rem',
                opacity: 0.6,
                transition: 'background 0.15s, opacity 0.15s',
              }}
              onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'; }}
              onMouseOut={(e) => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {theme === 'light' ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              title="Logout"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-navy-dim)',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '0.25rem',
                opacity: 0.6,
                transition: 'background 0.15s, opacity 0.15s',
              }}
              onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'; }}
              onMouseOut={(e) => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
