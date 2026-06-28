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
  apiCreateRazorpayOrder,
  apiVerifyRazorpayPayment,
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

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error: {
    description: string;
  };
}

interface RazorpayInstance {
  open(): void;
  on(event: string, callback: (resp: RazorpayFailedResponse) => void): void;
}

interface RazorpayConstructor {
  new (options: unknown): RazorpayInstance;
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
  
  // Upload queue state
  interface UploadQueueItem {
    id: string;
    filename: string;
    progress: number;
    status: 'queued' | 'uploading' | 'completed' | 'failed';
    error?: string;
  }
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Global drag-and-drop upload states
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);
  const dragCounter = useRef(0);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDraggingGlobal(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDraggingGlobal(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDraggingGlobal(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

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

  // Upgrade redirect handler (Standard Web Checkout)
  const handleUpgradeToPro = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const RazorpayClass = (window as Window & typeof globalThis & { Razorpay?: RazorpayConstructor }).Razorpay;
    if (!RazorpayClass) {
      showToast('Razorpay payment gateway is loading. Please try again in a moment.', 'error');
      return;
    }

    setUpgrading(true);
    try {
      // 1. Create a Razorpay Order (83000 INR paise = 830 INR)
      const order = await apiCreateRazorpayOrder(83000, 'INR');

      // 2. Open standard checkout payment modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Atlas",
        description: "Atlas Pro Subscription - 1 Month",
        order_id: order.order_id,
        handler: async function (response: RazorpayResponse) {
          setUpgrading(true);
          try {
            // 3. Verify signature on backend
            await apiVerifyRazorpayPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            showToast("🎉 Welcome to Atlas Pro! Your subscription is now active.", "success");
            fetchUsage();
            apiMe().then(res => {
              setLocalUser(res.user);
              setUser(res.user);
            }).catch(() => {});
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            showToast(`Verification failed: ${msg}`, "error");
          } finally {
            setUpgrading(false);
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || ""
        },
        theme: {
          color: "#1C1E2E"
        },
        modal: {
          ondismiss: function() {
            showToast("Payment cancelled — you can upgrade anytime.", "error");
            setUpgrading(false);
          }
        }
      };

      const rzp = new RazorpayClass(options);
      rzp.on('payment.failed', function (resp: RazorpayFailedResponse) {
        showToast(`Payment failed: ${resp.error.description}`, 'error');
        setUpgrading(false);
      });
      rzp.open();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      showToast(msg || 'Failed to start checkout. Please try again.', 'error');
      setUpgrading(false);
    }
  }, [user, fetchUsage]);

  // Ingest loop handler
  const handleUploadFiles = async (files: FileList) => {
    if (files.length === 0) return;
    setUploading(true);
    let successCount = 0;

    // Initialize all files in queue
    const timestamp = Date.now();
    const newItems: UploadQueueItem[] = Array.from(files).map((file, idx) => ({
      id: `${file.name}-${timestamp}-${idx}`,
      filename: file.name,
      progress: 0,
      status: 'queued',
    }));
    setUploadQueue((prev) => [...prev, ...newItems]);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const queueItem = newItems[i];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();

      if (!SUPPORTED_EXTENSIONS.includes(ext)) {
        setUploadQueue((prev) =>
          prev.map((item) =>
            item.id === queueItem.id
              ? { ...item, status: 'failed', error: 'Unsupported format' }
              : item
          )
        );
        showToast(`Unsupported format for ${file.name}. Allowed: ${SUPPORTED_EXTENSIONS.join(', ')}`, 'error');
        continue;
      }

      // Mark status as uploading
      setUploadQueue((prev) =>
        prev.map((item) =>
          item.id === queueItem.id ? { ...item, status: 'uploading', progress: 5 } : item
        )
      );

      // Simulate upload progress
      let currentProgress = 5;
      const progressTimer = setInterval(() => {
        if (currentProgress < 90) {
          currentProgress += Math.floor(Math.random() * 8) + 3;
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === queueItem.id && item.status === 'uploading'
                ? { ...item, progress: Math.min(currentProgress, 90) }
                : item
            )
          );
        }
      }, 250);

      try {
        await apiUploadDocument(file);
        clearInterval(progressTimer);
        setUploadQueue((prev) =>
          prev.map((item) =>
            item.id === queueItem.id ? { ...item, status: 'completed', progress: 100 } : item
          )
        );
        successCount++;
      } catch (err) {
        clearInterval(progressTimer);
        console.error(`Failed uploading ${file.name}:`, err);
        
        let errMsg = err instanceof Error ? err.message : String(err);
        if (isAuthError(err)) {
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === queueItem.id ? { ...item, status: 'failed', error: 'Authentication failed' } : item
            )
          );
          clearAuth();
          router.replace('/login');
          return;
        }

        const apiErr = err as { status?: number; message?: string };
        if (apiErr.status === 429) {
          const rawMsg = typeof apiErr.message === 'string' ? apiErr.message : '';
          const parsed = (() => { try { return JSON.parse(rawMsg); } catch { return null; } })();
          const limitMsg = parsed?.message || 'Daily upload limit reached. Upgrade to Pro for unlimited uploads.';
          errMsg = limitMsg;
          setUploadQueue((prev) =>
            prev.map((item) =>
              item.id === queueItem.id ? { ...item, status: 'failed', error: limitMsg } : item
            )
          );
          showToast(`⚡ ${limitMsg}`, 'error');
          fetchUsage();
          break;
        }

        setUploadQueue((prev) =>
          prev.map((item) =>
            item.id === queueItem.id ? { ...item, status: 'failed', error: errMsg } : item
          )
        );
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
          showToast={showToast}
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
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 12V3m0 0L8 7m4-4 4 4"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6"/></svg>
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
