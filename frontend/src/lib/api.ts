import type {
  AdvisorReflectionResponse,
  AssessmentQuestion,
  CASVECompareItem,
  CareerOption,
  EducationStage,
  RecommendationResponse,
  RoadmapResponse,
  SavedOption,
  StudentProfile,
  TokenResponse,
  XAIWeights,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (typeof window !== "undefined" && window.location.port !== "3000"
    ? "/api/v1"
    : "http://localhost:8000/api/v1");

const TOKEN_KEY = "careerpath_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (payload: {
    name: string;
    email: string;
    password: string;
    education_stage: EducationStage;
  }) =>
    request<TokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // XAI Recommendations & Guided Reflection (Tech Lead)
  getRecommendations: (payload: {
    stage?: EducationStage;
    weights?: XAIWeights;
    simulated_efficacy_boost?: Record<string, number>;
  }) =>
    request<RecommendationResponse>("/recommendations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  reflectWithAdvisor: (payload: {
    option_slug: string;
    student_question: string;
  }) =>
    request<AdvisorReflectionResponse>("/recommendations/reflect", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Assessment & Profile (Teammate 1)
  getQuestions: (stage: EducationStage) =>
    request<AssessmentQuestion[]>(`/assessment/questions?stage=${stage}`),

  getProfile: () => request<StudentProfile>("/assessment/profile"),

  // Explore & CASVE Compare (Teammate 2)
  listOptions: (stage?: EducationStage) =>
    request<CareerOption[]>(stage ? `/options?stage=${stage}` : "/options"),

  getSavedOptions: () => request<SavedOption[]>("/options/saved"),

  saveOption: (payload: { option_id: number; notes?: string; priority_rank?: number }) =>
    request<SavedOption>("/options/saved", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getCompareMatrix: () =>
    request<{ items: CASVECompareItem[] }>("/options/compare"),

  // Roadmap DAG (Teammate 3)
  getRoadmap: (roleSlug: string) =>
    request<RoadmapResponse>(`/roadmap/${roleSlug}`),

  checkInMilestone: (payload: {
    target_role_slug: string;
    node_id: string;
    completed: boolean;
    confidence_rating: number;
  }) =>
    request<{ saved: boolean; needs_remediation: boolean }>("/roadmap/check-in", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
