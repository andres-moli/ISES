import type {
  ApiResponse,
  Bundle,
  BundleDetail,
  BundleProgress,
  PaginatedData,
} from '@/types';

// @ts-ignore
const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1';

class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const isFormData = options?.body instanceof FormData;

  const response = await fetch(url, {
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
    ...options,
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      json?.error?.message ?? `Request failed: ${response.statusText}`,
      response.status,
      json
    );
  }

  return json as T;
}

// ─── Bundle Service ────────────────────────────────────────────────────────

export const bundleService = {
  getAll: async (page = 1, limit = 10): Promise<ApiResponse<PaginatedData<Bundle>>> =>
    request(`/bundles?page=${page}&limit=${limit}`),

  getById: async (id: string): Promise<ApiResponse<Bundle>> =>
    request(`/bundles/${id}`),

  getProgress: async (id: string): Promise<ApiResponse<BundleProgress>> =>
    request(`/bundles/${id}/progress`),

  getDetails: async (
    bundleId: string,
    page = 1,
    limit = 20,
    filters?: { status?: 'PENDING' | 'PROCESSED' | 'FAILED'; search?: string }
  ): Promise<ApiResponse<BundleDetail[]>> =>
    request(
      `/bundles/${bundleId}/details?page=${page}&limit=${limit}${
        filters?.status ? `&status=${encodeURIComponent(filters.status)}` : ''
      }${filters?.search ? `&search=${encodeURIComponent(filters.search)}` : ''}`
    ),

  create: async (data: { title: string; description: string }): Promise<ApiResponse<Bundle>> =>
    request('/bundles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  uploadFile: async (bundleId: string, file: File): Promise<ApiResponse<Bundle>> => {
    const formData = new FormData();
    formData.append('file', file);

    return request(`/bundles/${bundleId}/upload`, {
      method: 'POST',
      headers: {},
      body: formData,
    });
  },

  triggerEtl: async (bundleId: string): Promise<ApiResponse<{ bundleId: string; totalRecords: number }>> =>
    request(`/bundles/${bundleId}/process`, { method: 'POST' }),
};

export { ApiError };
