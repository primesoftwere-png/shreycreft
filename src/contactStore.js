export const OWNER_EMAIL = 'shreyponkiya@gmail.com';
const CHANNEL_NAME = 'shreycraft_contacts_channel';
const FALLBACK_TOKEN_KEY = 'shreycraft_admin_token';

export const PROJECT_TYPES = [
  'Business Website',
  'E-commerce Store',
  'Admin Dashboard',
  'Full-Stack Web App',
  'Other',
];

export const CONTACT_STATUSES = ['New', 'Reviewed', 'Replied'];

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

let memoryFallbackToken = '';

function readFallbackToken() {
  if (memoryFallbackToken) return memoryFallbackToken;
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(FALLBACK_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function writeFallbackToken(token) {
  memoryFallbackToken = token || '';
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      window.sessionStorage.setItem(FALLBACK_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(FALLBACK_TOKEN_KEY);
    }
  } catch {}
}

export function buildApiUrl(pathname) {
  if (/^https?:\/\//i.test(pathname)) return pathname;
  if (!API_BASE_URL) return pathname;
  return `${API_BASE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

function broadcastEvent(type) {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type });
    channel.close();
  } catch {}
}

function buildAuthHeaders(useAuth, extraHeaders = {}) {
  const headers = { ...extraHeaders };
  if (useAuth) {
    const token = readFallbackToken();
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  return headers;
}

async function requestRaw(pathname, { auth = false, skipContentType = false, ...options } = {}) {
  const headers = buildAuthHeaders(
    auth,
    skipContentType
      ? options.headers
      : { 'Content-Type': 'application/json', ...(options.headers || {}) }
  );

  const response = await fetch(buildApiUrl(pathname), {
    credentials: 'include',
    ...options,
    headers,
  });

  if (response.status === 401 && auth) {
    writeFallbackToken('');
  }

  return response;
}

async function requestJson(pathname, options = {}) {
  const response = await requestRaw(pathname, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function syncFallbackAuthMode(token) {
  if (!token) {
    writeFallbackToken('');
    return;
  }
  try {
    const cookieProbe = await requestJson('/api/auth/me', { auth: false });
    if (cookieProbe.authenticated) {
      // Browser accepted the HttpOnly cookie; avoid storing token in Web Storage
      writeFallbackToken('');
      return;
    }
  } catch {}
  writeFallbackToken(token);
}

export async function fetchBackendHealth() {
  return requestJson('/api/health');
}

export async function fetchPortfolioData() {
  return requestJson('/api/portfolio');
}

export async function fetchProjects({ includeUnpublished = false } = {}) {
  const qs = includeUnpublished ? '?includeUnpublished=true' : '';
  const data = await requestJson(`/api/projects${qs}`, { auth: includeUnpublished });
  return Array.isArray(data.projects) ? data.projects : [];
}

export async function createProject(payload) {
  const data = await requestJson('/api/projects', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(payload),
  });
  broadcastEvent('projects-updated');
  return data.project;
}

export async function updateProject(id, patch) {
  const data = await requestJson(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(patch),
  });
  broadcastEvent('projects-updated');
  return data.project;
}

export async function deleteProject(id) {
  await requestJson(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
  broadcastEvent('projects-updated');
}

export async function fetchAdminSession() {
  const data = await requestJson('/api/auth/me', { auth: true });
  const authenticated = Boolean(data.authenticated && data.admin);
  if (!authenticated) {
    writeFallbackToken('');
  }
  return {
    authenticated,
    admin: data.admin || null,
  };
}

export async function loginAdmin({ email, password }) {
  const data = await requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  await syncFallbackAuthMode(data.token);
  broadcastEvent('auth-changed');
  return data.admin;
}

export async function logoutAdmin() {
  try {
    await requestJson('/api/auth/logout', { method: 'POST', auth: true });
  } finally {
    writeFallbackToken('');
    broadcastEvent('auth-changed');
  }
}

export async function changeAdminPassword({ currentPassword, newPassword }) {
  const data = await requestJson('/api/auth/change-password', {
    method: 'POST',
    auth: true,
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await syncFallbackAuthMode(data.token);
  broadcastEvent('auth-changed');
  return data.admin;
}

export async function fetchInquiries({ status, q, limit, offset } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'All') params.set('status', status);
  if (q && q.trim()) params.set('q', q.trim());
  if (Number.isInteger(limit) && limit > 0) params.set('limit', String(limit));
  if (Number.isInteger(offset) && offset >= 0) params.set('offset', String(offset));

  const query = params.toString();
  const data = await requestJson(`/api/inquiries${query ? `?${query}` : ''}`, { auth: true });
  const inquiries = Array.isArray(data.inquiries) ? data.inquiries : [];
  return {
    inquiries,
    total: typeof data.total === 'number' ? data.total : inquiries.length,
    counts: data.counts || {
      New: inquiries.filter((i) => i.status === 'New').length,
      Reviewed: inquiries.filter((i) => i.status === 'Reviewed').length,
      Replied: inquiries.filter((i) => i.status === 'Replied').length,
    },
    database: data.database || 'sqlite',
  };
}

export async function fetchInquiryStats() {
  return requestJson('/api/inquiries/stats', { auth: true });
}

export async function downloadInquiriesCsv({ status, q } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'All') params.set('status', status);
  if (q && q.trim()) params.set('q', q.trim());
  const query = params.toString();

  const response = await requestRaw(`/api/inquiries/export${query ? `?${query}` : ''}`, {
    method: 'GET',
    auth: true,
    skipContentType: true,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.error || `Export failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="([^"]+)"/i);
  const filename = match?.[1] || `shreycraft-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function createInquiry({
  name,
  email,
  phone = '',
  projectType = 'Business Website',
  message,
  source = 'portfolio-contact-form',
  _gotcha = '',
}) {
  const data = await requestJson(`https://shreycraft-backend.vercel.app/api/inquiries`, {
    method: 'POST',
    body: JSON.stringify({ name, email, phone, projectType, message, source, _gotcha }),
  });
  broadcastEvent('inquiries-updated');
  return data.inquiry;
}

export async function updateInquiry(id, patch) {
  const data = await requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(patch),
  });
  broadcastEvent('inquiries-updated');
  return data.inquiry;
}

export async function updateInquiryStatus(id, status) {
  return updateInquiry(id, { status });
}

export async function deleteInquiry(id) {
  await requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    auth: true,
  });
  broadcastEvent('inquiries-updated');
}

export function subscribePortalEvents(onEvent) {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return () => {};
  }
  let channel = null;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => onEvent(event?.data?.type || 'inquiries-updated');
  } catch {}
  return () => {
    try {
      channel?.close();
    } catch {}
  };
}

export function subscribeContacts(onChange) {
  return subscribePortalEvents((type) => {
    if (type === 'inquiries-updated' || type === 'auth-changed') {
      onChange(type);
    }
  });
}

export function buildMailtoHref({
  to = OWNER_EMAIL,
  subject = "Let's build something",
  body = '',
} = {}) {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString().replaceAll('+', '%20');
  return `mailto:${to}${query ? `?${query}` : ''}`;
}

export function buildInquiryEmailHref(entry) {
  const lines = [
    `Name: ${entry.name || '-'}`,
    `Email: ${entry.email || '-'}`,
    `Phone / Company: ${entry.phone || '-'}`,
    `Project Type: ${entry.projectType || '-'}`,
    '',
    'Project Details:',
    entry.message || '-',
  ];
  return buildMailtoHref({
    to: OWNER_EMAIL,
    subject: `New Project Inquiry (${entry.projectType || 'Website'}) — ${entry.name || 'Visitor'}`,
    body: lines.join('\n'),
  });
}

export function exportContactsCsv(contacts) {
  const escape = (val) => {
    const str = String(val ?? '');
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  const headers = ['ID', 'Date', 'Status', 'Name', 'Email', 'Phone', 'Project Type', 'Message', 'Admin Notes'];
  const rows = contacts.map((c) => [
    c.id,
    c.createdAt,
    c.status,
    c.name,
    c.email,
    c.phone,
    c.projectType,
    c.message,
    c.adminNotes || '',
  ]);
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}
