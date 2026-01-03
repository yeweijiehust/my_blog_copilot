import { auth } from "./auth";

const API_BASE = "/api";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  tags: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
  coverImage?: string | null;
};

export type PostDetail = PostSummary & {
  content: string;
};

export type SiteSettings = {
  siteTitle: string;
  tagline?: string | null;
  bioMarkdown?: string | null;
  twitter?: string | null;
  github?: string | null;
};

type RequestOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
  skipJson?: boolean;
};

const buildQueryString = (params?: Record<string, string | undefined>) => {
  if (!params) return "";
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.append(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

const buildHeaders = (options: RequestOptions) => {
  const headers: Record<string, string> = { ...(options.headers ?? {}) };

  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  } else {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
  }

  const token = auth.getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: buildHeaders(options)
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (options.skipJson) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

const jsonBody = (payload: unknown) => JSON.stringify(payload);

export const apiClient = {
  health: () => request<{ status: string; timestamp: string }>("/health"),
  login: (password: string) =>
    request<{ token: string }>("/auth/login", {
      method: "POST",
      body: jsonBody({ password })
    }),
  listPosts: (filters?: { query?: string; tag?: string; status?: "draft" | "published" }) =>
    request<PostSummary[]>(
      `/posts${buildQueryString({ q: filters?.query, tag: filters?.tag, status: filters?.status })}`
    ),
  getPost: (slug: string) => request<PostDetail>(`/posts/${slug}`),
  createPost: (payload: unknown) =>
    request<PostDetail>("/posts", {
      method: "POST",
      body: jsonBody(payload)
    }),
  updatePost: (id: string, payload: unknown) =>
    request<PostDetail>(`/posts/${id}`, {
      method: "PUT",
      body: jsonBody(payload)
    }),
  uploadMedia: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<{ url: string; filename: string; mimetype: string }>("/media", {
      method: "POST",
      body: formData
    });
  },
  getSettings: () => request<SiteSettings>("/settings"),
  updateSettings: (payload: SiteSettings) =>
    request<SiteSettings>("/settings", {
      method: "PUT",
      body: jsonBody(payload)
    })
};
