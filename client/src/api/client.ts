const API_BASE = '/api';

export async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `API 오류: ${res.status}`);
  }
  return res.json();
}

export function sseUrl(path: string): string {
  return `${API_BASE}${path}`;
}
