import { getIdToken } from './firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = await getIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

async function fetchMultipart(url: string, formData: FormData) {
  const token = await getIdToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(error.error || 'Upload failed');
  }

  return response.json();
}

// Auth API
export const authApi = {
  me: () => fetchWithAuth('/auth/me'),
  register: (data: { fullName: string; ispName: string; phone?: string }) =>
    fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  sendEmailOtp: (email: string) => 
    fetch(`${API_BASE_URL}/auth/email/send-otp`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }) 
    }).then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OTP পাঠানো যায়নি');
      return data;
    }),
  verifyEmailOtp: (email: string, code: string) => 
    fetch(`${API_BASE_URL}/auth/email/verify-otp`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }) 
    }).then(async res => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      return data;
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
