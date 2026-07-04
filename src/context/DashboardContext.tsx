'use client';
import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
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
import { ChatMessage, ChatThread, DocumentInfo, UsageResponse } from '@/lib/types';
import { getThreadsStore, saveThreadsStore } from '@/lib/db';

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

export interface UploadQueueItem {
  id: string;
  filename: string;
  progress: number;
  status: 'queued' | 'uploading' | 'completed' | 'failed';
  error?: string;
}

interface DashboardContextType {
  ready: boolean;
  user: AuthUser | null;
  activeTab: 'Chat' | 'Library' | 'Discover' | 'Settings';
  setActiveTab: (tab: 'Chat' | 'Library' | 'Discover' | 'Settings') => void;
  
  documents: DocumentInfo[];
  loadingDocs: boolean;
  uploading: boolean;
  fetchDocuments: () => Promise<void>;
  handleUploadFiles: (files: FileList) => Promise<void>;
  docToDelete: string | null;
  setDocToDelete: (filename: string | null) => void;
  handleDeleteDocConfirmed: () => Promise<void>;
  
  threads: ChatThread[];
  activeThreadId: string;
  setActiveThreadId: (id: string) => void;
  activeThread: ChatThread | null;
  inputValue: string;
  setInputValue: (val: string) => void;
  querying: boolean;
  handleQuery: (queryText: string) => Promise<void>;
  handleNewConversation: () => void;
  handleDeleteThread: (threadId: string, e: React.MouseEvent) => void;
  exportConversation: () => void;
  handleTriggerPromptDiscover: (promptText: string) => void;
  
  temperature: number;
  setTemperature: (val: number) => void;
  topK: number;
  setTopK: (val: number) => void;
  
  profileName: string;
  setProfileName: (val: string) => void;
  currentPassword: string;
  setCurrentPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  savingProfile: boolean;
  handleSaveProfile: (e: React.FormEvent) => Promise<void>;
  
  usageData: UsageResponse | null;
  upgrading: boolean;
  handleUpgradeToPro: () => Promise<void>;
  fetchUsage: () => Promise<void>;
  
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
  
  uploadQueue: UploadQueueItem[];
  setUploadQueue: React.Dispatch<React.SetStateAction<UploadQueueItem[]>>;
  isDraggingGlobal: boolean;
  setIsDraggingGlobal: (val: boolean) => void;
  dragCounter: React.MutableRefObject<number>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  
  handleDragEnter: (e: React.DragEvent) => void;
  handleDragLeave: (e: React.DragEvent) => void;
  handleDragOver: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  
  const [ready, setReady] = useState(false);
  const [user, setLocalUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<'Chat' | 'Library' | 'Discover' | 'Settings'>('Chat');
  
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docToDelete, setDocToDelete] = useState<string | null>(null);
  
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [inputValue, setInputValue] = useState('');
  const [querying, setQuerying] = useState(false);
  
  const [temperature, setTemperature] = useState<number>(0.3);
  const [topK, setTopK] = useState<number>(5);

  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [usageData, setUsageData] = useState<UsageResponse | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);
  
  const dragCounter = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const loadThreads = async (userId: string) => {
    const cached = await getThreadsStore<ChatThread>(userId);
    if (cached && cached.length > 0) {
      setThreads(cached);
      setActiveThreadId(cached[0].id);
      return;
    }
    
    const defaultThread: ChatThread = {
      id: 'default-' + Date.now(),
      title: 'New conversation',
      messages: [],
      timestamp: Date.now(),
    };
    setThreads([defaultThread]);
    setActiveThreadId(defaultThread.id);
  };

  const saveThreads = useCallback(async (userId: string, updatedThreads: ChatThread[]) => {
    setThreads(updatedThreads);
    await saveThreadsStore(userId, updatedThreads);
  }, []);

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
  }, [router, showToast]);

  const fetchUsage = useCallback(async () => {
    if (!isAuthenticated()) return;
    try {
      const res = await apiGetUsage();
      setUsageData(res);
    } catch (err) {
      console.error('Failed to fetch usage data:', err);
    }
  }, []);

  useEffect(() => {
    async function verifySession() {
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
              await loadThreads(exchangeRes.user.user_id);
              setReady(true);
              return;
            }
          }
        }
      } catch (err) {
        console.error('Auth0 session check failed:', err);
      }

      if (!isAuthenticated()) {
        router.replace('/login');
        return;
      }
      try {
        const res = await apiMe();
        const curUser = res.user;
        setLocalUser(curUser);
        setProfileName(curUser.name || '');
        await loadThreads(curUser.user_id);
        setReady(true);
      } catch (err) {
        console.error('Session validation failed:', err);
        clearAuth();
        router.replace('/login');
      }
    }
    verifySession();
  }, [router]);

  useEffect(() => {
    if (ready) {
      const timer = setTimeout(() => {
        fetchDocuments();
        fetchUsage();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [ready, fetchDocuments, fetchUsage]);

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
  }, [ready, fetchUsage, showToast]);

  const handleUpgradeToPro = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const RazorpayClass = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay;
    if (!RazorpayClass) {
      showToast('Razorpay payment gateway is loading. Please try again in a moment.', 'error');
      return;
    }

    setUpgrading(true);
    try {
      const order = await apiCreateRazorpayOrder(83000, 'INR');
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
  }, [user, fetchUsage, showToast]);

  const handleUploadFiles = async (files: FileList) => {
    if (files.length === 0) return;
    setUploading(true);
    let successCount = 0;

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

      setUploadQueue((prev) =>
        prev.map((item) =>
          item.id === queueItem.id ? { ...item, status: 'uploading', progress: 5 } : item
        )
      );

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

    await saveThreads(user.user_id, updatedThreads);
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
        isNew: true, // Tag this message to trigger the mock stream animation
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
      await saveThreads(user.user_id, finalThreads);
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
        isNew: true,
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
      await saveThreads(user.user_id, finalThreads);
    } finally {
      setQuerying(false);
    }
  }, [user, activeThreadId, threads, saveThreads, topK, querying, fetchUsage, router, showToast]);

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
  }, [user, threads, activeThreadId, saveThreads, showToast]);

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

  const activeThread = threads.find(t => t.id === activeThreadId) || null;

  return (
    <DashboardContext.Provider value={{
      ready,
      user,
      activeTab,
      setActiveTab,
      
      documents,
      loadingDocs,
      uploading,
      fetchDocuments,
      handleUploadFiles,
      docToDelete,
      setDocToDelete,
      handleDeleteDocConfirmed,
      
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
      
      usageData,
      upgrading,
      handleUpgradeToPro,
      fetchUsage,
      
      toast,
      showToast,
      
      uploadQueue,
      setUploadQueue,
      isDraggingGlobal,
      setIsDraggingGlobal,
      dragCounter,
      fileInputRef,
      
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
