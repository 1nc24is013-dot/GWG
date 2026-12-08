const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');
const API_BASE = rawApiBase
  ? rawApiBase.endsWith('/api')
    ? rawApiBase
    : `${rawApiBase}/api`
  : '/api';

async function parseErrorDetail(res: Response, fallback: string): Promise<string> {
  try {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const err = await res.json();
      return err?.detail || fallback;
    }
    const text = await res.text();
    return text.trim().slice(0, 200) || fallback;
  } catch {
    return fallback;
  }
}

export function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Auth
  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'Registration failed'));
    }
    return res.json();
  },

  async login(data: any) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'Login failed'));
    }
    return res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Unauthorized');
    return res.json();
  },

  // Profile
  async getProfile() {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch profile');
    return res.json();
  },

  async updateProfile(data: any) {
    const res = await fetch(`${API_BASE}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'Failed to update profile'));
    }
    return res.json();
  },

  // Prediction
  async predict(data: any) {
    const res = await fetch(`${API_BASE}/recommendations/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'Prediction failed'));
    }
    return res.json();
  },

  async aiRecommend(data: any) {
    const res = await fetch(`${API_BASE}/recommendations/ai-recommend`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'AI recommendation failed'));
    }
    return res.json();
  },

  async getPredictionHistory() {
    const res = await fetch(`${API_BASE}/recommendations/history`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to load history');
    return res.json();
  },

  // Colleges
  async getColleges(params: Record<string, string | number>) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
    });
    const res = await fetch(`${API_BASE}/colleges?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch colleges');
    return res.json();
  },

  async getCollegeDetails(id: number) {
    const res = await fetch(`${API_BASE}/colleges/${id}`);
    if (!res.ok) throw new Error('Failed to fetch college details');
    return res.json();
  },

  async compareColleges(items: any[]) {
    const res = await fetch(`${API_BASE}/colleges/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!res.ok) throw new Error('Failed to compare colleges');
    return res.json();
  },

  // Saved Colleges
  async getSavedColleges() {
    const res = await fetch(`${API_BASE}/saved-colleges`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch saved colleges');
    return res.json();
  },

  async saveCollege(collegeId: number, branchId: number, notes?: string) {
    const res = await fetch(`${API_BASE}/saved-colleges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ college_id: collegeId, branch_id: branchId, notes }),
    });
    if (!res.ok) throw new Error('Failed to save college');
    return res.json();
  },

  async deleteSavedCollege(savedId: number) {
    const res = await fetch(`${API_BASE}/saved-colleges/${savedId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to remove saved college');
    return res.json();
  },

  // Chatbot
  async sendChatMessage(message: string, conversationId = 'default', language: 'en' | 'kn' = 'en') {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ message, conversation_id: conversationId, language }),
    });
    if (!res.ok) throw new Error('Chatbot request failed');
    return res.json();
  },

  async getChatHistory(conversationId = 'default') {
    const res = await fetch(`${API_BASE}/chat/history/${conversationId}`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return res.json();
  },

  // Metadata
  async getBranches() {
    const res = await fetch(`${API_BASE}/branches`);
    return res.json();
  },

  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  async getDistricts() {
    const res = await fetch(`${API_BASE}/districts`);
    return res.json();
  },

  // Admin
  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/data-quality`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Admin unauthorized');
    return res.json();
  },

  async getAdminDataSources() {
    const res = await fetch(`${API_BASE}/admin/data-sources`);
    return res.json();
  },

  async getImportLogs() {
    const res = await fetch(`${API_BASE}/admin/imports`, {
      headers: { ...getAuthHeader() },
    });
    return res.json();
  },

  async uploadDataset(formData: FormData) {
    const res = await fetch(`${API_BASE}/admin/import`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
      body: formData,
    });
    if (!res.ok) {
      throw new Error(await parseErrorDetail(res, 'Upload failed'));
    }
    return res.json();
  }
};
