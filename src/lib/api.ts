import { getToken, clearAuth } from './auth';

const rawBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
const BASE = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(init.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const ct = res.headers.get('content-type') ?? '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    // Auto-logout on expired/invalid token
    if (res.status === 401 && typeof window !== 'undefined') {
      clearAuth();
      window.location.href = '/login?expired=1';
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }

    const detail =
      typeof data === 'object' ? (data as { detail?: string }).detail ?? JSON.stringify(data) : data;
    throw new ApiError(res.status, String(detail));
  }

  return data as T;
}

// ─── Auth ────────────────────────────────────────────────────
export interface AuthResponse {
  token: string;
  user: { user_id: string; email: string; name: string; created_at: number };
}

export interface OtpPendingResponse {
  status: 'otp_pending';
  session_id: string;
  action: 'login' | 'signup';
  message: string;
}

export type AuthOrOtpResponse = AuthResponse | OtpPendingResponse;

export function apiLogin(email: string, password: string) {
  return request<AuthOrOtpResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}


export function apiSignup(email: string, password: string, name?: string) {
  return request<AuthOrOtpResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export function apiVerifyOtp(session_id: string, code: string) {
  return request<AuthResponse>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ session_id, code }),
  });
}

export interface ResendOtpResponse {
  status: string;
  message: string;
}

export function apiResendOtp(session_id: string) {
  return request<ResendOtpResponse>('/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify({ session_id }),
  });
}

export interface UserMeResponse {
  user: { user_id: string; email: string; name: string; created_at: number };
}

export function apiMe() {
  return request<UserMeResponse>('/auth/me');
}

export interface Auth0ExchangeResponse {
  token: string;
  user: {
    user_id: string;
    email: string;
    name: string;
    created_at: number;
  };
}

export function apiAuth0Exchange(accessToken: string) {
  return request<Auth0ExchangeResponse>('/auth/oauth/exchange', {
    method: 'POST',
    body: JSON.stringify({ accessToken }),
  });
}


// ─── Health ──────────────────────────────────────────────────
export interface HealthResponse {
  status: string;
  provider: string;
  timestamp: number;
}

export function apiHealth() {
  return request<HealthResponse>('/health');
}

// ─── Documents ───────────────────────────────────────────────
export interface DocumentInfo {
  filename: string;
  chunks: number;
}

export interface DocumentsListResponse {
  documents: DocumentInfo[];
  total: number;
}

export interface IngestResponse {
  status: string;
  message: string;
  filename: string;
  chunks_created: number;
  timestamp: number;
}

export interface DeleteResponse {
  status: string;
  message: string;
  chunks_deleted: number;
}

export function apiListDocuments() {
  return request<DocumentsListResponse>('/documents/list');
}

export function apiUploadDocument(file: File) {
  const form = new FormData();
  form.append('file', file);
  return request<IngestResponse>('/documents/upload', { method: 'POST', body: form });
}

export function apiDeleteDocument(filename: string) {
  return request<DeleteResponse>(`/documents/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
  });
}

// ─── Query ───────────────────────────────────────────────────
export interface QueryResponse {
  status: string;
  answer: string;
  confidence: number;
  sources_used: number;
  source_files: string[];
  chunks_total: number;
  processing_time: number;
}

export interface ApiChatMessage {
  role: string;
  text: string;
}

export function apiQuery(question: string, history: ApiChatMessage[] = [], top_k = 5) {
  return request<QueryResponse>('/query', {
    method: 'POST',
    body: JSON.stringify({ question, history, top_k }),
  });
}

// ─── Profile Edits ───────────────────────────────────────────
export interface UpdateProfileRequest {
  name?: string;
  current_password?: string;
  new_password?: string;
}

export interface UpdateProfileResponse {
  status: string;
  message: string;
  user: {
    user_id: string;
    email: string;
    name: string;
    created_at: number;
  };
}

export function apiUpdateProfile(data: UpdateProfileRequest) {
  return request<UpdateProfileResponse>('/auth/update', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ─── Usage & Rate Limits ─────────────────────────────────────
export interface UsageResponse {
  is_pro: boolean;
  uploads_used: number;
  uploads_limit: number | null;  // null = unlimited (Pro)
  queries_used: number;
  queries_limit: number | null;  // null = unlimited (Pro)
  reset_date: string;
}

export function apiGetUsage() {
  return request<UsageResponse>('/usage');
}

// ─── Razorpay Payments ───────────────────────────────────────
export interface RazorpayPaymentLinkResponse {
  checkout_url: string;
}

export function apiCreateRazorpayPaymentLink() {
  return request<RazorpayPaymentLinkResponse>('/razorpay/create-payment-link', {
    method: 'POST',
  });
}

export interface RazorpayOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
}

export function apiCreateRazorpayOrder(amount: number, currency: string = 'USD') {
  return request<RazorpayOrderResponse>('/razorpay/create-order', {
    method: 'POST',
    body: JSON.stringify({ amount, currency }),
  });
}

export interface RazorpayVerifyResponse {
  status: string;
  message: string;
}

export function apiVerifyRazorpayPayment(payload: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}) {
  return request<RazorpayVerifyResponse>('/razorpay/verify-payment', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

