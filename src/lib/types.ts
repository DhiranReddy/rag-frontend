export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  sources?: string[];
  confidence?: number;
  processingTime?: number;
  isNew?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}

export interface DocumentInfo {
  filename: string;
  chunks: number;
}

export interface UsageResponse {
  is_pro: boolean;
  uploads_used: number;
  uploads_limit: number | null;
  queries_used: number;
  queries_limit: number | null;
  reset_date: string;
}
