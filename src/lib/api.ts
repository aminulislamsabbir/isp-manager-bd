import { getIdToken } from './firebase';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function normalizeUrl(url: string) {
  return url.replace(/\/$/, '');
}

function buildApiBaseCandidates() {
  const envUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  const candidates: string[] = [];

  const addCandidate = (url?: string) => {
    if (!url) return;
    const normalized = normalizeUrl(url);
    if (!candidates.includes(normalized)) {
      candidates.push(normalized);
    }
  };

  if (typeof window === 'undefined') {
    addCandidate(envUrl || 'http://localhost:4000/api');
    return candidates;
  }

  const browserHost = window.location.hostname;
  const browserIsLocal = LOCAL_HOSTS.has(browserHost);
  const browserDefaultUrl = `${window.location.protocol}//${browserHost}:4000/api`;

  if (envUrl) {
    addCandidate(envUrl);

    try {
      const parsedUrl = new URL(envUrl);
      const envIsLocal = LOCAL_HOSTS.has(parsedUrl.hostname);

      if (envIsLocal && !browserIsLocal) {
        parsedUrl.hostname = browserHost;
        addCandidate(parsedUrl.toString());
      }
    } catch {
      // Ignore malformed env URLs and fall back to defaults below.
    }
  } else {
    addCandidate(browserIsLocal ? 'http://localhost:4000/api' : browserDefaultUrl);
  }

  if (!browserIsLocal) {
    addCandidate(browserDefaultUrl);
  }

  addCandidate('http://localhost:4000/api');

  return candidates;
}

const API_BASE_URL_CANDIDATES = buildApiBaseCandidates();
let activeApiBaseUrl = API_BASE_URL_CANDIDATES[0] || 'http://localhost:4000/api';

export function getApiBaseUrl() {
  return activeApiBaseUrl;
}

export function getApiOrigin() {
  return activeApiBaseUrl.replace(/\/api$/, '');
}

async function parseError(response: Response, fallbackMessage: string) {
  const error = await response.json().catch(() => ({ error: fallbackMessage }));
  return error.error || fallbackMessage;
}

async function fetchWithAuth(url: string, options: RequestInit = {}, tokenOverride?: string | null) {
  const token = tokenOverride ?? await getIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let lastError: unknown;

  for (const baseUrl of API_BASE_URL_CANDIDATES) {
    try {
      const response = await fetch(`${baseUrl}${url}`, {
        ...options,
        headers,
      });

      activeApiBaseUrl = baseUrl;

      if (!response.ok) {
        const message = await parseError(response, 'Request failed');
        throw new ApiError(message, response.status);
      }

      return response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Request failed');
}

async function fetchMultipart(url: string, formData: FormData) {
  const token = await getIdToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let lastError: unknown;

  for (const baseUrl of API_BASE_URL_CANDIDATES) {
    try {
      const response = await fetch(`${baseUrl}${url}`, {
        method: 'POST',
        headers,
        body: formData,
      });

      activeApiBaseUrl = baseUrl;

      if (!response.ok) {
        const message = await parseError(response, 'Upload failed');
        throw new ApiError(message, response.status);
      }

      return response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Upload failed');
}

// Auth API
export const authApi = {
  me: (token?: string | null) => fetchWithAuth('/auth/me', {}, token),
  register: (data: { fullName: string; ispName: string; phone?: string }, token?: string | null) =>
    fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify(data) }, token),
  sendEmailOtp: (email: string) =>
    fetchWithAuth('/auth/email/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyEmailOtp: (email: string, code: string) =>
    fetchWithAuth('/auth/email/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    }),
};

// ISP API
export const ispApi = {
  getSettings: () => fetchWithAuth('/isp/settings'),
  upsertSettings: (data: { slug: string; businessName: string }) =>
    fetchWithAuth('/isp/settings', { method: 'PUT', body: JSON.stringify(data) }),
  getBySlug: (slug: string) => fetchWithAuth(`/isp/by-slug/${slug}`),
};

// Complaints API
export const complaintsApi = {
  list: (params?: { status?: string }) => {
    const query = params?.status ? `?status=${params.status}` : '';
    return fetchWithAuth(`/complaints${query}`);
  },
  stats: () => fetchWithAuth('/complaints/stats'),
  submit: (formData: FormData) => fetchMultipart('/complaints', formData),
  updateStatus: (id: string, status: string) =>
    fetchWithAuth(`/complaints/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

// Admin API
export const adminApi = {
  stats: () => fetchWithAuth('/admin/stats'),
  isps: () => fetchWithAuth('/admin/isps'),
  complaints: (params?: { status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    const query = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return fetchWithAuth(`/admin/complaints${query}`);
  },
};

