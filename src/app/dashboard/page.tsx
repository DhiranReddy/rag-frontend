'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, clearAuth, setUser, setToken, AuthUser } from '@/lib/auth';
import {
  apiListDocuments,
  apiUploadDocument,
  apiDeleteDocument,
  apiQuery,
  apiMe,
  apiUpdateProfile,
  apiGetUsage,
  apiCreateRazorpayPaymentLink,
  apiAuth0Exchange,
} from '@/lib/api';

// Shared interfaces & components
import { ChatMessage, ChatThread, DocumentInfo, UsageResponse } from '@/lib/types';
import Sidebar from '@/components/dashboard/Sidebar';
import ChatTab from '@/components/dashboard/ChatTab';
import LibraryTab from '@/components/dashboard/LibraryTab';
import DiscoverTab from '@/components/dashboard/DiscoverTab';
import SettingsTab from '@/components/dashboard/SettingsTab';
import DeleteConfirmModal from '@/components/dashboard/DeleteConfirmModal';

const SUPPORTED_EXTENSIONS = [".txt", ".pdf", ".docx", ".csv", ".html", ".htm", ".md"];

function isAuthError(err: unknown): boolean {
  if (!err) return false;
  const status = (err as { status?: number }).status;
  if (status === 401 || status === 403) return true;
  
  const errMessage = (err as { message?: string }).message;
  const errDetail = (err as { detail?: string }).detail;
  const errStr = String(errMessage || errDetail || err).toLowerCase();
  return (
    errStr.includes('token') ||
    errStr.includes('signature') ||
    errStr.includes('unauthorized') ||
    errStr.includes('login') ||
    errStr.includes('auth')
  );
}

function cleanConversationTitle(query: string): string {
  let title = query.trim();
  title = title.replace(/[?\.!]+$/, '');
  const prefixes = [
    /^(can you\s+)/i,
    /^(please\s+)/i,
    /^(could you\s+)/i,
    /^(show me\s+)/i,
    /^(tell me about\s+)/i,
    /^(extract\s+)/i,
    /^(summarize\s+)/i,
    /^(what is\s+)/i,
    /^(what are\s+)/i,
    /^(how to\s+)/i,
    /^(find\s+)/i,
  ];
  for (const regex of prefixes) {
    if (regex.test(title)) {
      title = title.replace(regex, '');
      break;
    }
  }
  title = title.charAt(0).toUpperCase() + title.slice(1);
  if (title.length > 30) {
    title = title.substring(0, 30).trim() + '...';
  }
  return title || 'Conversation';
}

export default function DashboardPage() {
  const router = useRouter();
  
  // App context states
  const [ready, setReady] = useState(false);
  const [user, setLocalUser] = useState<AuthUser | null>(null);
  
  // Tab states
  const [activeTab, setActiveTab] = useState<'Chat' | 'Library' | 'Discover' | 'Settings'>('Chat');
  
  // Document library states
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Chat active thread states
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [inputValue, setInputValue] = useState('');
  const [querying, setQuerying] = useState(false);
  
  // Configuration settings parameters
  const [temperature, setTemperature] = useState<number>(0.3);
  const [topK, setTopK] = useState<number>(5);

  // Profile Edit fields
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Usage states
  const [usageData, setUsageData] = useState<UsageResponse | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  // Shared alerts/toasts
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [docToDelete, setDocToDelete] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Toast trigger
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Local storage threads management
  const loadThreads = (userId: string) => {
    try {
      const stored = localStorage.getItem(`rag_threads_${userId}`);
      if (stored) {
        const parsed = JSON.parse(stored) as ChatThread[];
        setThreads(parsed);
        if (parsed.length > 0) {
          setActiveThreadId(parsed[0].id);
          return;
        }
      }
    } catch (e) {
      console.error('Failed to load threads:', e);
    }
    
    // Default thread fallback
    const defaultThread: ChatThread = {
      id: 'default-' + Date.now(),
      title: 'New conversation',
      messages: [],
      timestamp: Date.now(),
    };
    setThreads([defaultThread]);
    setActiveThreadId(defaultThread.id);
  };

  const saveThreads = useCallback((userId: string, updatedThreads: ChatThread[]) => {
    setThreads(updatedThreads);
    try {
      localStorage.setItem(`rag_threads_${userId}`, JSON.stringify(updatedThreads));
    } catch (e) {
      console.error('Failed to save threads:', e);
    }
  }, []);

  // Fetch document library
  const fetchDocuments = useCallback(async () => {
    if (!isAuthenticated()) return;
    setLoadingDocs(true);
    try {
      const res = await apiListDocuments();
      setDocuments(res.documents || []);
    } catch (err) {
      console.error('Failed to fetch library:', err);
      if (isAuthError(err)) {
        clearAuth();
        router.replace('/login');
        return;
      }
      showToast('Could not load document library', 'error');
    } finally {
      setLoadingDocs(false);
    }
  }, [router]);

  // Fetch usage counts
  const fetchUsage = useCallback(async () => {
    if (!isAuthenticated()) return;
    try {
      const res = await apiGetUsage();
      setUsageData(res);
    } catch (err) {
      console.error('Failed to fetch usage data:', err);
    }
  }, []);

  // Verify auth session on mount
  useEffect(() => {
    async function verifySession() {
      // 1. Try to check Auth0 session first
      try {
        const profileRes = await fetch('/auth/profile');
        if (profileRes.ok) {
          const tokenRes = await fetch('/auth/access-token');
          if (tokenRes.ok) {
            const tokenData = await tokenRes.json();
            const accessToken = tokenData.token || tokenData.access_token;
            if (accessToken) {
              const exchangeRes = await apiAuth0Exchange(accessToken);
              setToken(exchangeRes.token);
              setUser(exchangeRes.user);
              setLocalUser(exchangeRes.user);
              setProfileName(exchangeRes.user.name || '');
              loadThreads(exchangeRes.user.user_id);
              setReady(true);
              return;
            }
          }
        }
      } catch (err) {
        console.error('Auth0 session check failed:', err);
      }

      // 2. Fallback to standard token auth
      if (!isAuthenticated()) {
        router.replace('/login');
        return;
      }
      try {
        const res = await apiMe();
        const curUser = res.user;
        setLocalUser(curUser);
        setProfileName(curUser.name || '');
        loadThreads(curUser.user_id);
        setReady(true);
      } catch (err) {
        console.error('Session validation failed:', err);
        clearAuth();
        router.replace('/login');
      }
    }
    verifySession();
  }, [router]);

  // Fetch documents and usage
  useEffect(() => {
    if (ready) {
      const timer = setTimeout(() => {
        fetchDocuments();
        fetchUsage();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [ready, fetchDocuments, fetchUsage]);

  // Handle payments redirect parameter callbacks
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (payment === 'success') {
      const timer = setTimeout(() => {
        showToast('🎉 Welcome to Atlas Pro! Your subscription is now active.', 'success');
        apiMe().then(res => {
          setLocalUser(res.user);
          setUser(res.user);
        }).catch(() => {});
        fetchUsage();
      }, 0);
      window.history.replaceState({}, '', '/dashboard');
      return () => clearTimeout(timer);
    } else if (payment === 'cancelled') {
      const timer = setTimeout(() => {
        showToast('Payment cancelled — you can upgrade anytime.', 'error');
      }, 0);
      window.history.replaceState({}, '', '/dashboard');
      return () => clearTimeout(timer);
    }
  }, [ready, fetchUsage]);

  // Upgrade redirect handler
  const handleUpgradeToPro = useCallback(async () => {
    setUpgrading(true);
    try {
      const { checkout_url } = await apiCreateRazorpayPaymentLink();
      window.location.href = checkout_url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(msg || 'Failed to start checkout. Please try again.', 'error');
      setUpgrading(false);
    }
  }, []);

  // Ingest loop handler
  const handleUploadFiles = async (files: FileList) => {
    if (files.length === 0) return;
    setUploading(true);
    let successCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!SUPPORTED_EXTENSIONS.includes(ext)) {
        showToast(`Unsupported format for ${file.name}. Allowed: ${SUPPORTED_EXTENSIONS.join(', ')}`, 'error');
        continue;
      }
      try {
        await apiUploadDocument(file);
        successCount++;
      } catch (err) {
        console.error(`Failed uploading ${file.name}:`, err);
        if (isAuthError(err)) {
          clearAuth();
          router.replace('/login');
          return;
        }
        const apiErr = err as { status?: number; message?: string };
        if (apiErr.status === 429) {
          const rawMsg = typeof apiErr.message === 'string' ? apiErr.message : '';
          const parsed = (() => { try { return JSON.parse(rawMsg); } catch { return null; } })();
          const msg = parsed?.message || 'Daily upload limit reached. Upgrade to Pro for unlimited uploads.';
          showToast(`⚡ ${msg}`, 'error');
          fetchUsage();
          break;
        }
        const errMsg = err instanceof Error ? err.message : String(err);
        showToast(`Failed uploading ${file.name}: ${errMsg}`, 'error');
      }
    }

    if (successCount > 0) {
      showToast(`Successfully uploaded ${successCount} document${successCount > 1 ? 's' : ''}`);
      fetchDocuments();
      fetchUsage();
    }
    setUploading(false);
  };

  // Document deletion confirmed
  const handleDeleteDocConfirmed = async () => {
    if (!docToDelete) return;
    const filename = docToDelete;
    setDocToDelete(null);
    try {
      await apiDeleteDocument(filename);
      showToast(`Deleted ${filename}`);
      fetchDocuments();
    } catch (err) {
      console.error(`Failed deleting ${filename}:`, err);
      if (isAuthError(err)) {
        clearAuth();
        router.replace('/login');
        return;
      }
      const errMsg = err instanceof Error ? err.message : String(err);
      showToast(`Failed to delete document: ${errMsg}`, 'error');
    }
  };

  // Run RAG Query
  const handleQuery = useCallback(async (queryText: string) => {
    if (!queryText.trim() || querying || !user) return;

    const targetId = activeThreadId;
    const activeThread = threads.find(t => t.id === targetId);

    const userMsg: ChatMessage = {
      role: 'user',
      text: queryText.trim(),
      timestamp: Date.now(),
    };

    const updatedMessages = [...(activeThread?.messages || []), userMsg];
    let threadTitle = activeThread?.title || 'New conversation';
    
    if (activeThread?.messages.length === 0 || threadTitle === 'New conversation') {
      threadTitle = cleanConversationTitle(queryText);
    }

    const updatedThreads = threads.map(t => {
      if (t.id === targetId) {
        return {
          ...t,
          title: threadTitle,
          messages: updatedMessages,
          timestamp: Date.now(),
        };
      }
      return t;
    });

    saveThreads(user.user_id, updatedThreads);
    setInputValue('');
    setQuerying(true);

    const historyParam = (activeThread?.messages || []).map(m => ({
      role: m.role,
      text: m.text,
    }));

    try {
      const res = await apiQuery(queryText.trim(), historyParam, topK);
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        text: res.answer,
        timestamp: Date.now(),
        sources: res.source_files,
        confidence: res.confidence,
        processingTime: res.processing_time,
      };

      const finalThreads = updatedThreads.map(t => {
        if (t.id === targetId) {
          return {
            ...t,
            messages: [...updatedMessages, assistantMsg],
            timestamp: Date.now(),
          };
        }
        return t;
      });
      saveThreads(user.user_id, finalThreads);
      fetchUsage();
    } catch (err) {
      console.error('RAG query failed:', err);
      if (isAuthError(err)) {
        clearAuth();
        router.replace('/login');
        return;
      }
      const apiErr = err as { status?: number; message?: string };
      let errMsgStr = err instanceof Error ? err.message : String(err);
      let isRateLimit = false;
      if (apiErr.status === 429) {
        isRateLimit = true;
        const parsed = (() => { try { return JSON.parse(errMsgStr); } catch { return null; } })();
        errMsgStr = parsed?.message || 'Daily question limit reached. Upgrade to Pro for unlimited questions.';
        showToast(`⚡ ${errMsgStr}`, 'error');
        fetchUsage();
      }
      const errMsg: ChatMessage = {
        role: 'assistant',
        text: isRateLimit
          ? `⚡ **Daily limit reached.** ${errMsgStr}\n\nUpgrade to **Atlas Pro** for unlimited questions per day.`
          : `Unable to retrieve answer. ${errMsgStr || 'Check your backend connection.'}`,
        timestamp: Date.now(),
      };
      const finalThreads = updatedThreads.map(t => {
        if (t.id === targetId) {
          return {
            ...t,
            messages: [...updatedMessages, errMsg],
            timestamp: Date.now(),
          };
        }
        return t;
      });
      saveThreads(user.user_id, finalThreads);
    } finally {
      setQuerying(false);
    }
  }, [user, activeThreadId, threads, saveThreads, topK, querying, fetchUsage, router]);

  // Create new thread
  const handleNewConversation = useCallback(() => {
    if (!user) return;
    const newThread: ChatThread = {
      id: 'thread-' + Date.now(),
      title: 'New conversation',
      messages: [],
      timestamp: Date.now(),
    };
    const updated = [newThread, ...threads];
    saveThreads(user.user_id, updated);
    setActiveThreadId(newThread.id);
  }, [user, threads, saveThreads]);

  // Delete conversation thread
  const handleDeleteThread = useCallback((threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) return;
    
    if (threads.length <= 1) {
      const resetThread: ChatThread = {
        id: 'default-' + Date.now(),
        title: 'New conversation',
        messages: [],
        timestamp: Date.now(),
      };
      saveThreads(user.user_id, [resetThread]);
      setActiveThreadId(resetThread.id);
      showToast('Conversation reset');
      return;
    }

    const filtered = threads.filter(t => t.id !== threadId);
    saveThreads(user.user_id, filtered);
    if (activeThreadId === threadId) {
      setActiveThreadId(filtered[0].id);
    }
    showToast('Deleted conversation');
  }, [user, threads, activeThreadId, saveThreads]);

  // Profile fields saving
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (newPassword || currentPassword) {
      if (!currentPassword) {
        showToast('Current password is required to change password', 'error');
        return;
      }
      if (!newPassword) {
        showToast('New password cannot be empty', 'error');
        return;
      }
      if (newPassword.length < 6) {
        showToast('New password must be at least 6 characters long', 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        showToast('New password and confirm password do not match', 'error');
        return;
      }
    }
    
    setSavingProfile(true);
    try {
      const updateData: Record<string, string> = {};
      if (profileName.trim() !== (user.name || '')) {
        updateData.name = profileName.trim();
      }
      if (newPassword) {
        updateData.current_password = currentPassword;
        updateData.new_password = newPassword;
      }
      if (Object.keys(updateData).length === 0) {
        showToast('No changes detected');
        setSavingProfile(false);
        return;
      }
      
      const res = await apiUpdateProfile(updateData);
      const updatedUser = res.user;
      setLocalUser({ ...user, ...updatedUser });
      setUser({ ...user, ...updatedUser });
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Profile updated successfully');
    } catch (err) {
      console.error('Failed to update profile:', err);
      if (isAuthError(err)) {
        clearAuth();
        router.replace('/login');
        return;
      }
      const errMsg = err instanceof Error ? err.message : String(err);
      showToast(errMsg || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // Export Chat to Markdown
  const exportConversation = () => {
    const activeThread = threads.find(t => t.id === activeThreadId);
    if (!activeThread || activeThread.messages.length === 0) return;
    
    let markdown = `# Conversation: ${activeThread.title}\n\n`;
    activeThread.messages.forEach(msg => {
      const roleName = msg.role === 'user' ? 'User' : 'Atlas';
      const dateStr = new Date(msg.timestamp).toLocaleString();
      markdown += `### **${roleName}** _(${dateStr})_\n\n${msg.text}\n\n`;
      if (msg.sources && msg.sources.length > 0) {
        markdown += `*Sources cited:*\n`;
        msg.sources.forEach(src => {
          markdown += `- ${src}\n`;
        });
        markdown += `\n`;
      }
      if (msg.confidence !== undefined) {
        markdown += `*Similarity Confidence Score: ${(msg.confidence * 100).toFixed(1)}%*\n\n`;
      }
      markdown += `---\n\n`;
    });
    
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeThread.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_conversation.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Conversation exported');
  };

  const handleTriggerPromptDiscover = (promptText: string) => {
    setActiveTab('Chat');
    handleQuery(promptText);
  };

  if (!ready || !user) return null;

  const activeThread = threads.find(t => t.id === activeThreadId) || null;

  return (
    <div style={{ height: '100vh', overflow: 'hidden', display: 'flex', backgroundColor: 'var(--color-cream)' }}>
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
      <Sidebar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        threads={threads}
        activeThreadId={activeThreadId}
        setActiveThreadId={setActiveThreadId}
        onNewConversation={handleNewConversation}
        onDeleteThread={handleDeleteThread}
        onLogout={() => {
          clearAuth();
          window.location.href = '/auth/logout';
        }}
        usageData={usageData}
        upgrading={upgrading}
        onUpgrade={handleUpgradeToPro}
      />

      {/* Render Active Tab */}
      {activeTab === 'Chat' && (
        <ChatTab
          activeThread={activeThread}
          documents={documents}
          documentsCount={documents.length}
          querying={querying}
          inputValue={inputValue}
          setInputValue={setInputValue}
          onSendQuery={handleQuery}
          onTriggerFileUpload={() => fileInputRef.current?.click()}
          onDeleteDoc={setDocToDelete}
          uploading={uploading}
          onExportConversation={exportConversation}
        />
      )}

      {activeTab === 'Library' && (
        <LibraryTab
          documents={documents}
          loadingDocs={loadingDocs}
          uploading={uploading}
          onDeleteDoc={setDocToDelete}
          onTriggerFileUpload={() => fileInputRef.current?.click()}
          onUploadFiles={handleUploadFiles}
        />
      )}

      {activeTab === 'Discover' && (
        <DiscoverTab
          documents={documents}
          onTriggerPrompt={handleTriggerPromptDiscover}
        />
      )}

      {activeTab === 'Settings' && (
        <SettingsTab
          user={user}
          profileName={profileName}
          setProfileName={setProfileName}
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          savingProfile={savingProfile}
          onSaveProfile={handleSaveProfile}
          temperature={temperature}
          setTemperature={setTemperature}
          topK={topK}
          setTopK={setTopK}
        />
      )}

      {/* Floating toast alerts */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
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
    </div>
  );
}
