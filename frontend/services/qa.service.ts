export type QaType = 'TEXT' | 'YES_NO' | 'OPTIONS';

export type QaEntry = {
  id: number;
  questionText: string;
  type: QaType;
  answer: string | null;
  options: string[] | null;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type QaListResponse = {
  entries: QaEntry[];
  total: number;
};

export type CreateQaEntryInput = {
  questionText: string;
  type: QaType;
  answer: string | null;
  options: string[] | null;
  tags: string[];
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Request failed: ${response.status}`);
  }

  return data as T;
}

export function fetchQaEntries() {
  return request<QaListResponse>('/qa');
}

export function createQaEntry(body: CreateQaEntryInput) {
  return request<QaEntry>('/qa', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}
