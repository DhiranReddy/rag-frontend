'use client';
import React from 'react';

interface SettingsTabProps {
  user: { name?: string; email: string };
  profileName: string;
  setProfileName: (val: string) => void;
  currentPassword: string;
  setCurrentPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  savingProfile: boolean;
  onSaveProfile: (e: React.FormEvent) => void;
  temperature: number;
  setTemperature: (val: number) => void;
  topK: number;
  setTopK: (val: number) => void;
}

export default function SettingsTab({
  user,
  profileName,
  setProfileName,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  savingProfile,
  onSaveProfile,
  temperature,
  setTemperature,
  topK,
  setTopK,
}: SettingsTabProps) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem', height: '100%' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif)', margin: 0 }}>
          System Settings
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.25rem' }}>
          Configure model parameters, vector database connections, and layout themes.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', maxWidth: '680px' }}>
        {/* User Profile Settings */}
        <div style={{ backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>User Profile Details</h3>
          <form onSubmit={onSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Email Address (Read-only) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.025)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--color-navy-dim)',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'var(--font-mono), monospace',
                  cursor: 'not-allowed',
                }}
              />
            </div>

            {/* Display Name */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>Display Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your display name"
                required
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.6)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--color-navy)',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'var(--font-inter), sans-serif',
                  outline: 'none',
                  transition: 'border 0.15s ease-in-out',
                }}
              />
            </div>

            {/* Change Password Divider */}
            <div style={{ borderBottom: '1px solid var(--color-border-light)', margin: '0.5rem 0' }} />
            
            <h4 style={{ fontSize: '0.85rem', color: 'var(--color-navy)', margin: 0, fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Security & Password</h4>

            {/* Current Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.6)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--color-navy)',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'var(--font-inter), sans-serif',
                  outline: 'none',
                }}
              />
            </div>

            {/* New Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min. 6 chars)"
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.6)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--color-navy)',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'var(--font-inter), sans-serif',
                  outline: 'none',
                }}
              />
            </div>

            {/* Confirm Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.6)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.5rem',
                  fontSize: '0.85rem',
                  color: 'var(--color-navy)',
                  padding: '0.6rem 0.8rem',
                  fontFamily: 'var(--font-inter), sans-serif',
                  outline: 'none',
                }}
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={savingProfile}
              style={{
                backgroundColor: 'var(--color-navy)',
                color: 'var(--color-cream)',
                border: 'none',
                borderRadius: '0.5rem',
                padding: '0.7rem 1.25rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'opacity 0.15s',
                marginTop: '0.5rem',
                fontFamily: 'var(--font-inter), sans-serif',
                opacity: savingProfile ? 0.7 : 1,
              }}
            >
              {savingProfile ? (
                <>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--color-cream)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                  Saving changes...
                </>
              ) : 'Save Profile Changes'}
            </button>

          </form>
        </div>

        {/* RAG Settings */}
        <div style={{ backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '1rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Model Parameters</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Temperature slider */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>
                <span>Model Temperature: <strong style={{ fontWeight: 600 }}>{temperature}</strong></span>
                <span style={{ color: 'var(--color-navy-dim)' }}>Creative vs Precise</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-navy)' }}
              />
            </div>

            {/* Top K selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--color-navy)', fontFamily: 'var(--font-inter), sans-serif' }}>
                <span>Top K Results: <strong style={{ fontWeight: 600 }}>{topK}</strong></span>
                <span style={{ color: 'var(--color-navy-dim)' }}>Context count returned</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-navy)' }}
              />
            </div>
          </div>
        </div>

        {/* Save notification */}
        <div style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontStyle: 'italic', fontFamily: 'var(--font-inter), sans-serif', padding: '0 0.5rem' }}>
          * Settings changes are saved in local state memory.
        </div>
      </div>
    </div>
  );
}
