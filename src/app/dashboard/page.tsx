'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, clearAuth, setUser } from '@/lib/auth';
import {
  apiListDocuments,
  apiUploadDocument,
  apiDeleteDocument,
  apiQuery,
  apiMe,
  apiUpdateProfile,
  DocumentInfo
} from '@/lib/api';
import RAGLogo from '@/components/RAGLogo';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  sources?: string[];
  confidence?: number;
  processingTime?: number;
}

interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}

const SUPPORTED_EXTENSIONS = [".txt", ".pdf", ".docx", ".csv", ".html", ".htm", ".md"];

function renderMessageText(text: string) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  
  const parseInline = (str: string): React.ReactNode[] => {
    // Parse bold **text**
    const parts = str.split(/(\*\*[^*]+\*\*)/g);
    return parts.flatMap((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return [<strong key={`b-${idx}`} style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{part.slice(2, -2)}</strong>];
      }
      // Parse italic *text*
      const subparts = part.split(/(\*[^*]+\*)/g);
      return subparts.flatMap((subpart, sIdx) => {
        if (subpart.startsWith('*') && subpart.endsWith('*')) {
          return [<em key={`i-${idx}-${sIdx}`}>{subpart.slice(1, -1)}</em>];
        }
        // Parse inline code `code`
        const codeParts = subpart.split(/(`[^`]+`)/g);
        return codeParts.map((codePart, cIdx) => {
          if (codePart.startsWith('`') && codePart.endsWith('`')) {
            return (
              <code 
                key={`c-${idx}-${sIdx}-${cIdx}`} 
                style={{ 
                  backgroundColor: 'rgba(0,0,0,0.06)', 
                  padding: '0.15rem 0.35rem', 
                  borderRadius: '0.25rem', 
                  fontFamily: 'var(--font-mono), monospace', 
                  fontSize: '0.85em',
                  color: 'var(--color-navy)'
                }}
              >
                {codePart.slice(1, -1)}
              </code>
            );
          }
          return codePart;
        });
      });
    });
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // 1. Code block parser
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      // Language code parsing is not used for custom styling
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      
      elements.push(
        <pre 
          key={`code-${i}`} 
          style={{ 
            backgroundColor: 'rgba(0,0,0,0.05)', 
            border: '1px solid var(--color-border)',
            padding: '1rem', 
            borderRadius: '0.5rem', 
            fontFamily: 'var(--font-mono), monospace', 
            fontSize: '0.82rem',
            overflowX: 'auto',
            marginBottom: '0.85rem',
            lineHeight: '1.4'
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }
    
    // 2. Table parser
    const isTableHeader = trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
    const isDividerLine = (str: string) => {
      const s = str.trim();
      return s.startsWith('|') && s.endsWith('|') && /^[|:\-\s]+$/.test(s);
    };
    
    if (isTableHeader && i + 1 < lines.length && isDividerLine(lines[i + 1])) {
      const headers = trimmed.split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
      i += 2; // Skip header and divider
      
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowCells = lines[i].trim().split('|').map(s => s.trim()).filter((s, idx, arr) => idx > 0 && idx < arr.length - 1);
        rows.push(rowCells);
        i++;
      }
      
      elements.push(
        <div key={`table-wrapper-${i}`} style={{ overflowX: 'auto', marginBottom: '1.25rem', marginTop: '0.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', border: '1px solid var(--color-border)' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(0,0,0,0.04)', borderBottom: '2px solid var(--color-border)' }}>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} style={{ padding: '0.6rem 0.8rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-navy)', borderRight: '1px solid var(--color-border-light)' }}>
                    {parseInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={rIdx} style={{ borderBottom: '1px solid var(--color-border-light)', backgroundColor: rIdx % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.015)' }}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} style={{ padding: '0.55rem 0.8rem', borderRight: '1px solid var(--color-border-light)', color: 'var(--color-navy)' }}>
                      {parseInline(cell || '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }
    
    // 3. Unordered list parser
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        const itemTrimmed = lines[i].trim();
        const content = itemTrimmed.substring(2);
        const leadSpaces = lines[i].length - lines[i].trimStart().length;
        const isNested = leadSpaces >= 2;
        
        items.push(
          <li 
            key={`li-uo-${i}`} 
            style={{ 
              marginBottom: '0.35rem', 
              marginLeft: isNested ? '1.5rem' : '0.5rem', 
              listStyleType: isNested ? 'circle' : 'disc' 
            }}
          >
            {parseInline(content)}
          </li>
        );
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} style={{ marginBottom: '0.85rem', paddingLeft: '1.25rem' }}>
          {items}
        </ul>
      );
      continue;
    }
    
    // 4. Ordered list parser
    const isOrderedItem = /^\d+\.\s+/.test(trimmed);
    if (isOrderedItem) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemTrimmed = lines[i].trim();
        const match = itemTrimmed.match(/^(\d+)\.\s+(.*)/);
        if (match) {
          const content = match[2];
          const leadSpaces = lines[i].length - lines[i].trimStart().length;
          const isNested = leadSpaces >= 2;
          
          items.push(
            <li 
              key={`li-o-${i}`} 
              style={{ 
                marginBottom: '0.35rem', 
                marginLeft: isNested ? '1.5rem' : '0.5rem',
                listStyleType: 'decimal'
              }}
            >
              {parseInline(content)}
            </li>
          );
        }
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} style={{ marginBottom: '0.85rem', paddingLeft: '1.25rem' }}>
          {items}
        </ol>
      );
      continue;
    }
    
    // 5. Blockquote parser
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().substring(1).trim());
        i++;
      }
      elements.push(
        <blockquote 
          key={`quote-${i}`} 
          style={{ 
            borderLeft: '3px solid var(--color-border)', 
            paddingLeft: '1rem', 
            color: 'var(--color-navy-dim)', 
            fontStyle: 'italic',
            margin: '0.5rem 0 0.85rem 0'
          }}
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx} style={{ marginBottom: '0.3rem' }}>
              {parseInline(ql)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }
    
    // 6. Horizontal rule
    if (trimmed === '---' || trimmed === '***') {
      elements.push(
        <hr key={`hr-${i}`} style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1rem 0' }} />
      );
      i++;
      continue;
    }
    
    // 7. Headings
    if (trimmed.startsWith('#')) {
      let level = 0;
      while (level < trimmed.length && trimmed[level] === '#') {
        level++;
      }
      const content = trimmed.substring(level).trim();
      const fontSize = level === 1 ? '1.45rem' : level === 2 ? '1.25rem' : level === 3 ? '1.05rem' : '0.92rem';
      
      elements.push(
        <div 
          key={`h-${i}`} 
          style={{ 
            fontSize, 
            fontWeight: 600, 
            marginTop: '1rem', 
            marginBottom: '0.45rem', 
            fontFamily: 'var(--font-serif), serif',
            color: 'var(--color-navy)'
          }}
        >
          {parseInline(content)}
        </div>
      );
      i++;
      continue;
    }
    
    // 8. Empty lines
    if (trimmed === '') {
      elements.push(<div key={`spacer-${i}`} style={{ height: '0.4rem' }} />);
      i++;
      continue;
    }
    
    // 9. Standard paragraph
    elements.push(
      <p key={`p-${i}`} style={{ marginBottom: '0.65rem', lineHeight: '1.6' }}>
        {parseInline(line)}
      </p>
    );
    i++;
  }
  
  return <div style={{ fontSize: '0.9rem' }}>{elements}</div>;
}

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
  // Strip trailing punctuation
  title = title.replace(/[?\.!]+$/, '');
  
  // Remove common question prefixes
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
  
  // Capitalize first letter
  title = title.charAt(0).toUpperCase() + title.slice(1);
  
  // Cap at 30 chars
  if (title.length > 30) {
    title = title.substring(0, 30).trim() + '...';
  }
  return title || 'Conversation';
}

export default function DashboardPage() {
  const router = useRouter();
  
  // App states
  const [ready, setReady] = useState(false);
  const [user, setLocalUser] = useState<{ user_id: string; name?: string; email: string } | null>(null);
  
  // Document states
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  // Thread / Chat states
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [querying, setQuerying] = useState(false);
  const [activeTab, setActiveTab] = useState<'Chat' | 'Library' | 'Discover' | 'Settings'>('Chat');
  const [temperature, setTemperature] = useState<number>(0.3);
  const [topK, setTopK] = useState<number>(5);
  
  // Feedback states
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [hoveredDoc, setHoveredDoc] = useState<string | null>(null);
  const [docToDelete, setDocToDelete] = useState<string | null>(null);
  const [hoveredThread, setHoveredThread] = useState<string | null>(null);

  // User profile edit states
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [renderTime, setRenderTime] = useState(() => Date.now());
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Helper to show toast notifications
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Helper to load/save threads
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
      console.error('Failed to load threads from localStorage:', e);
    }
    
    // Fallback: create default thread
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
      console.error('Failed to save threads to localStorage:', e);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setRenderTime(Date.now());
    }, 0);
    return () => clearTimeout(timer);
  }, [threads]);

  // 1. Session verification & setup
  useEffect(() => {
    async function verifySession() {
      if (!isAuthenticated()) {
        router.replace('/login');
        return;
      }
      
      try {
        // Validate active token against API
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

  // 2. Fetch document library
  const fetchDocuments = useCallback(async () => {
    if (!isAuthenticated()) return;
    setLoadingDocs(true);
    try {
      const res = await apiListDocuments();
      setDocuments(res.documents || []);
    } catch (err) {
      console.error('Failed to fetch document library:', err);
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

  useEffect(() => {
    if (ready) {
      const timer = setTimeout(() => {
        fetchDocuments();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [ready, fetchDocuments]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threads, querying]);

  // Auto-resize chat textarea based on input text length
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = '58px';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${Math.min(scrollHeight, 160)}px`;
    }
  }, [inputValue]);

  // Sync activeThreadId to threads[0] if missing or not found in threads
  useEffect(() => {
    if (threads.length > 0) {
      const exists = threads.some(t => t.id === activeThreadId);
      if (!exists) {
        const timer = setTimeout(() => {
          setActiveThreadId(threads[0].id);
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, [threads, activeThreadId]);

  // Sync active theme class/variables on document elements
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-cream', '#ECEAE4');
    root.style.setProperty('--color-navy', '#1C1E2E');
    root.style.setProperty('--color-navy-dim', '#555568');
    root.style.setProperty('--color-border', '#D4D2CC');
    root.style.setProperty('--color-border-light', 'rgba(0, 0, 0, 0.06)');
    root.style.setProperty('--color-white', '#FFFFFF');
  }, []);

  // Active Thread computation
  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  // Document Upload processing
  const handleUploadFiles = async (files: FileList) => {
    if (files.length === 0) return;
    setUploading(true);
    let successCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!SUPPORTED_EXTENSIONS.includes(ext)) {
        showToast(`Unsupported format for ${file.name}. Required: ${SUPPORTED_EXTENSIONS.join(', ')}`, 'error');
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
        const errMsg = err instanceof Error ? err.message : String(err);
        showToast(`Failed uploading ${file.name}: ${errMsg}`, 'error');
      }
    }

    if (successCount > 0) {
      showToast(`Successfully uploaded ${successCount} document${successCount > 1 ? 's' : ''}`);
      fetchDocuments();
    }
    setUploading(false);
  };

  // Document Deletion
  const handleDeleteDoc = (filename: string) => {
    console.log("handleDeleteDoc initiated for:", filename);
    setDocToDelete(filename);
  };

  // RAG Query Handler
  const handleQuery = useCallback(async (queryText: string) => {
    if (!queryText.trim() || querying) return;
    if (!user) return;

    const targetId = activeThread?.id || activeThreadId;

    // Create user message
    const userMsg: ChatMessage = {
      role: 'user',
      text: queryText.trim(),
      timestamp: Date.now(),
    };

    // Update active thread with user message
    const updatedMessages = [...(activeThread?.messages || []), userMsg];
    let threadTitle = activeThread?.title || 'New conversation';
    
    // If it was empty thread or still named 'New conversation', set title dynamically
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
    } catch (err) {
      console.error('RAG query failed:', err);
      if (isAuthError(err)) {
        clearAuth();
        router.replace('/login');
        return;
      }
      const errMsgStr = err instanceof Error ? err.message : String(err);
      const errMsg: ChatMessage = {
        role: 'assistant',
        text: `Unable to retrieve answer. ${errMsgStr || 'Check your backend connection.'}`,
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
  }, [user, activeThread, activeThreadId, threads, saveThreads, topK, router, querying]);

  // Keyboard controls
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery(inputValue);
    }
  };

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
      // Don't delete if it's the last thread, just reset it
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

  // Filter threads for search
  const filteredThreads = threads.filter(t =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.messages.some(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Logout handler
  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  // Save profile edits handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    // Check if passwords match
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
      
      // Update local storage and component state
      const updatedUser = res.user;
      setLocalUser(updatedUser);
      setUser(updatedUser);
      
      // Clear password fields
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

  // Export current conversation to Markdown
  const exportConversation = () => {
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

  // Navigation Items
  const navItems: { label: 'Chat' | 'Library' | 'Discover' | 'Settings'; icon: React.ReactNode }[] = [
    { label: 'Chat', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
    { label: 'Library', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg> },
    { label: 'Discover', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
    { label: 'Settings', icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
  ];

  if (!ready || !user) return null;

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

      {/* ===== Left Sidebar ===== */}
      <div style={{
        width: '252px',
        borderRight: '1px solid rgba(0,0,0,0.07)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-cream)',
        padding: '1.25rem 0.75rem',
        flexShrink: 0,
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

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '1.75rem' }}>
          {navItems.map((item) => {
            const isActive = activeTab === item.label;
            return (
              <a
                key={item.label}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab(item.label);
                  if (item.label === 'Library') {
                    fetchDocuments();
                  }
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
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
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
                  paddingRight: '0.5rem',
                  paddingTop: '0.4rem',
                  paddingBottom: '0.4rem',
                  outline: 'none',
                  fontFamily: 'var(--font-inter), sans-serif',
                }}
              />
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
                
                // Formulate human relative timestamp (e.g. "Just now" or "Yesterday")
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
                        onClick={(e) => handleDeleteThread(t.id, e)}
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

        {/* User Profile */}
        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.07)', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 0.5rem 0.25rem' }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-navy)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontFamily: 'var(--font-inter), sans-serif' }}>
              {user.name || 'User'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--color-navy-dim)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', fontFamily: 'var(--font-inter), sans-serif' }}>
              {user.email}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            style={{ background: 'none', border: 'none', color: 'var(--color-navy-dim)', cursor: 'pointer', padding: '0.25rem', flexShrink: 0 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </div>

      {/* ===== Center Chat Area ===== */}
      {activeTab === 'Chat' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflow: 'hidden' }}>
          {/* Subtle Top Blue Glow */}
          <div style={{ position: 'absolute', top: '-80px', left: '15%', right: '15%', height: '120px', background: 'radial-gradient(ellipse at center, rgba(37,99,235,0.12) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0, pointerEvents: 'none' }} />

          {/* Header */}
          <header style={{ padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1rem', color: 'var(--color-navy)', margin: 0, fontFamily: 'var(--font-inter), sans-serif', fontWeight: 600 }}>
                {activeThread?.title || 'New conversation'}
              </h2>
              {activeThread && activeThread.messages.length > 0 && (
                <button
                  onClick={exportConversation}
                  title="Export Conversation as Markdown"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-navy-dim)',
                    cursor: 'pointer',
                    padding: '0.25rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    opacity: 0.6,
                    borderRadius: '0.25rem',
                    transition: 'background 0.15s, opacity 0.15s',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'; }}
                  onMouseOut={(e) => { e.currentTarget.style.opacity = '0.6'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </button>
              )}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-inter), sans-serif' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: querying ? '#EAB308' : '#22C55E' }} />
              Atlas · {querying ? 'Thinking...' : 'Connected'}
            </div>
          </header>

          {/* Content Area */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
            {!activeThread || activeThread.messages.length === 0 ? (
              /* EMPTY STATE */
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 2rem' }}>
                <div style={{ marginBottom: '1.25rem', opacity: 0.7 }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                </div>
                <h1 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-serif)', color: 'var(--color-navy)', marginBottom: '0.75rem', textAlign: 'center', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  What shall we read today?
                </h1>
                <p style={{ color: 'var(--color-navy-dim)', marginBottom: '2.5rem', textAlign: 'center', maxWidth: '380px', fontFamily: 'var(--font-inter), sans-serif', fontSize: '0.9rem', lineHeight: '1.65', fontWeight: 400 }}>
                  {documents.length === 0 ? 
                    "Upload files to your Knowledge Base library on the right to start querying documents." :
                    "Ask a question or request a summary across your indexed reading room."
                  }
                </p>

                {documents.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', maxWidth: '580px', width: '100%' }}>
                    {[
                      'Summarize key insights of my files in 5 bullet points',
                      'Extract every key numeric metric mentioned',
                      'Identify and list the core assumptions',
                      'Summarize the primary conclusions or findings'
                    ].map((prompt, i) => (
                      <div
                        key={i}
                        onClick={() => handleQuery(prompt)}
                        style={{
                          padding: '1.1rem 1.25rem',
                          backgroundColor: 'rgba(255,255,255,0.6)',
                          border: '1px solid rgba(0,0,0,0.08)',
                          borderRadius: '0.75rem',
                          fontSize: '0.85rem',
                          color: 'var(--color-navy)',
                          cursor: 'pointer',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                          transition: 'border-color 0.15s, box-shadow 0.15s',
                          fontFamily: 'var(--font-inter), sans-serif',
                          fontWeight: 400,
                          lineHeight: '1.5',
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.18)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.07)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.08)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; }}
                      >
                        {prompt}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ACTIVE CHAT STATE */
              <div style={{ flex: 1, padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                {activeThread.messages.map((m, i) => {
                  const isUser = m.role === 'user';
                  return (
                    <div
                      key={i}
                      style={{
                        maxWidth: '760px',
                        margin: '0 auto',
                        width: '100%',
                        display: 'flex',
                        justifyContent: isUser ? 'flex-end' : 'flex-start',
                        gap: '0.75rem'
                      }}
                    >
                      {!isUser && (
                        <div style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-navy)',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontSize: '0.75rem',
                          fontFamily: 'var(--font-serif), Georgia, serif',
                          fontStyle: 'italic'
                        }}>
                          A
                        </div>
                      )}
                      
                      <div style={{
                        backgroundColor: isUser ? 'rgba(0,0,0,0.04)' : 'transparent',
                        padding: isUser ? '0.85rem 1.25rem' : '0',
                        borderRadius: isUser ? '1rem' : '0',
                        borderBottomRightRadius: isUser ? '0.2rem' : '0',
                        maxWidth: isUser ? '75%' : '100%',
                        color: 'var(--color-navy)',
                        fontSize: '0.9rem',
                        lineHeight: '1.7',
                        fontFamily: 'var(--font-inter), sans-serif',
                        fontWeight: 400
                      }}>
                        <div>{renderMessageText(m.text)}</div>
                        
                        {!isUser && m.sources && m.sources.length > 0 && (
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                            {m.sources.map((src, sIdx) => (
                              <span
                                key={sIdx}
                                title={`Cited from ${src}`}
                                style={{
                                  padding: '0.2rem 0.6rem',
                                  border: '1px solid rgba(0,0,0,0.1)',
                                  borderRadius: '9999px',
                                  fontSize: '0.72rem',
                                  color: 'var(--color-navy-dim)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontFamily: 'var(--font-mono), monospace'
                                }}
                              >
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                {src.length > 20 ? src.substring(0, 17) + '...' : src}
                              </span>
                            ))}
                          </div>
                        )}

                        {!isUser && m.processingTime !== undefined && (
                          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.4rem', fontSize: '0.7rem', color: 'var(--color-navy-dim)', opacity: 0.7 }}>
                            <span>Time: {m.processingTime.toFixed(2)}s</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {querying && (
                  <div style={{ maxWidth: '760px', margin: '0 auto', width: '100%', display: 'flex', gap: '0.75rem' }}>
                    <div style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-navy)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontSize: '0.75rem',
                      fontFamily: 'var(--font-serif), Georgia, serif',
                      fontStyle: 'italic'
                    }}>
                      A
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0.5rem 0' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out' }} />
                      <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out 0.2s' }} />
                      <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--color-navy-dim)', animation: 'pulse 1.2s infinite ease-in-out 0.4s' }} />
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div style={{ padding: '1.25rem 2rem 1.75rem', maxWidth: '860px', margin: '0 auto', width: '100%', zIndex: 10 }}>
            <form onSubmit={(e) => { e.preventDefault(); handleQuery(inputValue); }} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <textarea
                ref={textareaRef}
                placeholder={documents.length === 0 ? "Upload documents first to start querying..." : "Ask Atlas about your documents…"}
                value={inputValue}
                disabled={documents.length === 0 || querying}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{
                  width: '100%',
                  padding: '1.1rem 4.5rem 1.1rem 1.4rem',
                  borderRadius: '0.875rem',
                  border: '1px solid rgba(0,0,0,0.1)',
                  backgroundColor: documents.length === 0 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.7)',
                  fontSize: '0.9rem',
                  color: 'var(--color-navy)',
                  outline: 'none',
                  boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
                  resize: 'none',
                  height: '58px',
                  lineHeight: '1.5',
                  fontFamily: 'var(--font-inter), sans-serif',
                  fontWeight: 400,
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-navy)'; e.target.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(0,0,0,0.1)'; e.target.style.boxShadow = '0 2px 16px rgba(0,0,0,0.05)'; }}
              />
              
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload files"
                disabled={uploading}
                style={{ position: 'absolute', right: '3.25rem', background: 'none', border: 'none', color: 'var(--color-navy-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: uploading ? 0.4 : 0.6 }}
              >
                {uploading ? (
                  <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid var(--color-navy-dim)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                )}
              </button>
              
              <button
                type="submit"
                disabled={!inputValue.trim() || querying}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: (inputValue.trim() && !querying) ? 'var(--color-navy)' : 'rgba(0,0,0,0.06)',
                  border: 'none',
                  color: (inputValue.trim() && !querying) ? 'white' : 'var(--color-navy-dim)',
                  cursor: (inputValue.trim() && !querying) ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s'
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
              </button>
            </form>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.6rem', padding: '0 0.25rem', fontSize: '0.72rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>
              <span>{documents.length} document{documents.length === 1 ? '' : 's'} in context</span>
              <span><span style={{ opacity: 0.6 }}>Enter to send</span> <span style={{ margin: '0 0.35rem', opacity: 0.4 }}>·</span> <span style={{ opacity: 0.6 }}>Shift + Enter for newline</span></span>
            </div>
          </div>
        </div>
      )}

      {/* ===== Library Tab View ===== */}
      {activeTab === 'Library' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem' }}>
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
              onClick={() => fileInputRef.current?.click()}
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
              <h3 style={{ fontSize: '1.25rem', color: 'var(--color-green)', marginTop: '0.5rem', marginBottom: 0, fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--color-green)' }} />
                Online
              </h3>
            </div>
          </div>

          {/* Main Library Content */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
            
            {/* Document List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.5rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Indexed Documents</h3>
              
              {documents.length === 0 ? (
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
                          {doc.chunks} vector chunk{doc.chunks === 1 ? '' : 's'} · status: <span style={{ color: 'var(--color-green)', fontWeight: 500 }}>indexed</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleDeleteDoc(doc.filename);
                      }}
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
                        zIndex: 10,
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
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files) handleUploadFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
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
      )}

      {/* ===== Discover Tab View ===== */}
      {activeTab === 'Discover' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', color: 'var(--color-navy)', fontFamily: 'var(--font-serif)', margin: 0 }}>
              Discover Document Insights
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.25rem' }}>
              Explore semantic insights and extract highlights from your documents.
            </p>
          </div>

          {/* Quick Suggestions / Exploration Cards */}
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Extract Key Topics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
            {[
              { title: "Summarize Insights", query: "Summarize key insights of my files in 5 bullet points", desc: "Get a high-level summary overview of all indexed document resources." },
              { title: "Extract Metrics", query: "Extract every key numeric metric mentioned", desc: "List and extract all dates, statistics, percentages, and metrics." },
              { title: "Identify Assumptions", query: "Identify and list the core assumptions", desc: "Find explicit or implicit design choices and baseline assumptions." },
              { title: "Primary Conclusions", query: "Summarize the primary conclusions or findings", desc: "Review major findings and ultimate conclusions of the documents." }
            ].map((card, i) => (
              <div
                key={i}
                onClick={() => {
                  setActiveTab('Chat');
                  handleQuery(card.query);
                }}
                style={{
                  padding: '1.25rem 1.5rem',
                  backgroundColor: 'rgba(255,255,255,0.5)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  transition: 'transform 0.15s, border-color 0.15s',
                }}
                onMouseOver={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.18)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-navy)', margin: 0, fontFamily: 'var(--font-inter), sans-serif', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                  {card.title}
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.4rem', lineHeight: '1.5' }}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Document Index Overview */}
          <h3 style={{ fontSize: '1rem', color: 'var(--color-navy)', marginBottom: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-inter), sans-serif' }}>Knowledge Index Breakdown</h3>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.4)', border: '1px solid var(--color-border)', borderRadius: '0.75rem', padding: '1.5rem' }}>
            {documents.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--color-navy-dim)', margin: 0, fontFamily: 'var(--font-inter), sans-serif' }}>
                No documents loaded. Go to the Library tab to index files.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {documents.map((doc, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderBottom: idx === documents.length - 1 ? 'none' : '1px solid var(--color-border)', paddingBottom: idx === documents.length - 1 ? 0 : '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-navy)', fontFamily: 'var(--font-mono), monospace' }}>{doc.filename}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>{doc.chunks} chunks</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                      <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>RAG Context</span>
                      <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Vectorized</span>
                      <span style={{ padding: '0.15rem 0.5rem', backgroundColor: 'rgba(0,0,0,0.04)', borderRadius: '4px', fontSize: '0.68rem', color: 'var(--color-green)', fontFamily: 'var(--font-inter), sans-serif', fontWeight: 500 }}>Active</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== Settings Tab View ===== */}
      {activeTab === 'Settings' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-cream)', position: 'relative', overflowY: 'auto', padding: '2rem 3rem' }}>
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
              <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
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
      )}

      {/* ===== Right Sidebar ===== */}
      {activeTab === 'Chat' && (
        <div style={{
          width: '300px',
          borderLeft: '1px solid rgba(0,0,0,0.07)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--color-cream)',
          padding: '1.5rem',
          flexShrink: 0,
        }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-navy)', margin: 0, fontFamily: 'var(--font-inter), sans-serif' }}>Knowledge base</h3>
              <span style={{ fontSize: '0.72rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>
                {documents.length} document{documents.length === 1 ? '' : 's'} indexed
              </span>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Add documents"
              disabled={uploading}
              style={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: 'var(--color-navy)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', opacity: uploading ? 0.5 : 1 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          </header>

          {/* Scrollable list of active documents */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto' }}>
            {loadingDocs && documents.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 0', gap: '0.5rem' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--color-navy-dim)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif' }}>Loading library...</span>
              </div>
            ) : documents.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', border: '1px dashed rgba(0,0,0,0.1)', borderRadius: '0.5rem', backgroundColor: 'rgba(255,255,255,0.2)' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', margin: 0 }}>No files indexed yet.</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', fontFamily: 'var(--font-inter), sans-serif', marginTop: '0.25rem', opacity: 0.8 }}>Use the dropzone below to feed your reading room.</p>
              </div>
            ) : (
              documents.map((doc, i) => {
                const isHovered = hoveredDoc === doc.filename;
                return (
                  <div
                    key={i}
                    onMouseEnter={() => setHoveredDoc(doc.filename)}
                    onMouseLeave={() => setHoveredDoc(null)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem',
                      backgroundColor: 'rgba(255,255,255,0.5)',
                      border: '1px solid rgba(0,0,0,0.07)',
                      borderRadius: '0.5rem',
                      position: 'relative'
                    }}
                  >
                    <div style={{ color: 'var(--color-navy-dim)', flexShrink: 0 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div style={{ overflow: 'hidden', flex: 1, paddingRight: isHovered ? '1.5rem' : '0' }}>
                      <div style={{
                        fontSize: '0.82rem',
                        color: 'var(--color-navy)',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        overflow: 'hidden',
                        fontFamily: 'var(--font-mono), monospace'
                      }}>
                        {doc.filename}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--color-navy-dim)', marginTop: '0.1rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                        {doc.chunks} chunk{doc.chunks === 1 ? '' : 's'}
                      </div>
                    </div>
                    
                    {isHovered && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleDeleteDoc(doc.filename);
                        }}
                        title="Delete document"
                        style={{
                          position: 'absolute',
                          right: '0.5rem',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: '#EF4444',
                          cursor: 'pointer',
                          padding: '0.25rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '0.25rem',
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                          zIndex: 10,
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Dropzone container */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) handleUploadFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              marginTop: '1rem',
              padding: '1.25rem',
              border: isDragging ? '2px dashed var(--color-navy)' : '1px dashed rgba(0,0,0,0.12)',
              borderRadius: '0.75rem',
              textAlign: 'center',
              backgroundColor: isDragging ? 'rgba(0,0,0,0.02)' : 'transparent',
              cursor: uploading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease-in-out',
              transform: isDragging ? 'scale(1.02)' : 'scale(1)',
            }}
          >
            {uploading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid var(--color-navy)', borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
                <div style={{ fontSize: '0.82rem', color: 'var(--color-navy)', fontWeight: 500, fontFamily: 'var(--font-inter), sans-serif' }}>Uploading...</div>
              </div>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy-dim)" strokeWidth="1.75" style={{ margin: '0 auto 0.5rem', opacity: 0.6 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-navy)', fontWeight: 500, fontFamily: 'var(--font-inter), sans-serif' }}>
                  {isDragging ? 'Drop files here!' : 'Drop document here'}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-navy-dim)', marginTop: '0.2rem', fontFamily: 'var(--font-inter), sans-serif' }}>
                  PDF · DOCX · TXT · CSV · MD
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating toast notification */}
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

      {/* Delete Confirmation Modal */}
      {docToDelete && (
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
                Are you sure you want to delete <strong style={{ color: 'var(--color-navy)', wordBreak: 'break-all' }}>&ldquo;{docToDelete}&rdquo;</strong>?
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
                onClick={() => setDocToDelete(null)}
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
                onClick={async () => {
                  const filename = docToDelete;
                  setDocToDelete(null);
                  console.log("Delete confirmed for:", filename);
                  try {
                    const res = await apiDeleteDocument(filename);
                    console.log("Delete API call succeeded:", res);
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
                }}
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
      )}

      {/* Inject custom CSS keyframes dynamically */}
      <style jsx global>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        @keyframes slideIn {
          from { transform: translateY(1rem); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalScale {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
