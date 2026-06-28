'use client';
import React, { useState, useEffect } from 'react';
import RAGLogo from '@/components/RAGLogo';
import { ChatThread, UsageResponse } from '@/lib/types';

interface SidebarProps {
  user: { name?: string; email: string };
  activeTab: 'Chat' | 'Library' | 'Discover' | 'Settings';
  setActiveTab: (tab: 'Chat' | 'Library' | 'Discover' | 'Settings') => void;
  threads: ChatThread[];
  activeThreadId: string;
  setActiveThreadId: (id: string) => void;
  onNewConversation: () => void;
  onDeleteThread: (id: string, e: React.MouseEvent) => void;
  onLogout: () => void;
  usageData: UsageResponse | null;
  upgrading: boolean;
  onUpgrade: () => void;
}

export default function Sidebar({
  user,
  activeTab,
  setActiveTab,
  threads,
  activeThreadId,
  setActiveThreadId,
  onNewConversation,
  onDeleteThread,
  onLogout,
  usageData,
  upgrading,
  onUpgrade,
}: SidebarProps) {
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
    }, 30000); // refresh relative timestamps every 30s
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
          onClick={onNewConversation}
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
                  opacity: 0.5,
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '0.5'}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
          {filteredThreads.length === 0 ? (
            <div style={{ padding: '0.75rem', fontSize: '0.78rem', color: 'var(--color-navy-dim)', textAlign: 'center', fontFamily: 'var(--font-inter), sans-serif' }}>
              No threads found
            </div>
          ) : (
            filteredThreads.map((t) => {
              const isActive = t.id === activeThreadId;
              const isHovered = hoveredThread === t.id;
              
              const diffMin = Math.round((renderTime - t.timestamp) / 60000);
              let timeStr = 'Just now';
              if (diffMin >= 60 * 24) timeStr = 'Yesterday';
              else if (diffMin >= 60) timeStr = `${Math.round(diffMin / 60)}h ago`;
              else if (diffMin > 0) timeStr = `${diffMin}m ago`;

              return (
                <div
                  key={t.id}
                  onClick={() => setActiveThreadId(t.id)}
                  onMouseEnter={() => setHoveredThread(t.id)}
                  onMouseLeave={() => setHoveredThread(null)}
                  style={{
                    padding: '0.55rem 0.75rem',
                    backgroundColor: isActive ? 'rgba(0,0,0,0.05)' : 'transparent',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'relative',
                  }}
                >
                  <div style={{ flex: 1, overflow: 'hidden', marginRight: '0.5rem' }}>
                    <div style={{
                      fontSize: '0.85rem',
                      color: 'var(--color-navy)',
                      fontWeight: isActive ? 500 : 400,
                      fontFamily: 'var(--font-inter), sans-serif',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {t.title}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-navy-dim)', marginTop: '0.15rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                      {timeStr}
                    </div>
                  </div>

                  {(isHovered || isActive) && (
                    <button
                      onClick={(e) => onDeleteThread(t.id, e)}
                      title="Delete conversation"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-navy-dim)',
                        cursor: 'pointer',
                        opacity: 0.6,
                        padding: '0.15rem',
                        borderRadius: '0.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onMouseOver={(e) => { e.stopPropagation(); e.currentTarget.style.opacity = '1'; e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'; }}
                      onMouseOut={(e) => { e.stopPropagation(); e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Usage Indicators */}
      {usageData && (
        <div style={{
          marginBottom: '1rem',
          padding: '0.75rem',
          backgroundColor: 'rgba(0,0,0,0.02)',
          borderRadius: '0.5rem',
          border: '1px solid rgba(0,0,0,0.05)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: usageData.is_pro ? '#B45309' : 'var(--color-navy-dim)',
              fontFamily: 'var(--font-inter), sans-serif',
            }}>
              {usageData.is_pro ? '✦ Atlas Pro' : 'Free Plan'}
            </span>
          </div>

          <div style={{ fontSize: '0.7rem', display: 'flex', justifyContent: 'space-between', color: 'var(--color-navy)', marginBottom: '0.2rem' }}>
            <span>Doc Limits:</span>
            <span style={{ fontWeight: 600 }}>{usageData.uploads_used}/{usageData.uploads_limit ?? '∞'}</span>
          </div>
          <div style={{ fontSize: '0.7rem', display: 'flex', justifyContent: 'space-between', color: 'var(--color-navy)', marginBottom: '0.4rem' }}>
            <span>Questions:</span>
            <span style={{ fontWeight: 600 }}>{usageData.queries_used}/{usageData.queries_limit ?? '∞'}</span>
          </div>

          {!usageData.is_pro && (
            <button
              onClick={onUpgrade}
              disabled={upgrading}
              style={{
                width: '100%',
                padding: '0.4rem',
                background: 'linear-gradient(135deg, #1C1E2E 0%, #374151 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.35rem',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: upgrading ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-inter), sans-serif',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              {upgrading ? 'Loading...' : 'Upgrade ($9.99/mo)'}
            </button>
          )}
        </div>
      )}

      {/* User Profile */}
      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid rgba(0,0,0,0.07)', display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.25rem' }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-navy)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontFamily: 'var(--font-inter), sans-serif' }}>
            {user.name || 'User'}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontFamily: 'var(--font-inter), sans-serif' }}>
            {user.email}
          </div>
        </div>
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          style={{ background: 'none', border: 'none', color: 'var(--color-navy-dim)', cursor: 'pointer', padding: '0.25rem', flexShrink: 0, display: 'flex', alignItems: 'center' }}
        >
          {theme === 'light' ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          )}
        </button>
        <button
          onClick={onLogout}
          title="Sign out"
          style={{ background: 'none', border: 'none', color: 'var(--color-navy-dim)', cursor: 'pointer', padding: '0.25rem', flexShrink: 0 }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </div>
  );
}
