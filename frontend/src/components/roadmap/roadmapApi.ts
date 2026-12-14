import { getAuthToken } from "@/lib/api";

import type {
  CheckInRequest,
  CheckInResponse,
  DagRoadmapResponse,
  RoleSummary,
} from "./types";

// Same value as lib/api.ts, which does not export it.
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export function hasAuthToken(): boolean {
  return Boolean(getAuthToken());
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
    // FastAPI validation errors put an array in `detail`.
    throw new Error(
      typeof body.detail === "string"
        ? body.detail
        : `Request failed (${res.status})`,
    );
  }
  return res.json() as Promise<T>;
}

export function fetchRoles(): Promise<RoleSummary[]> {
  return request<RoleSummary[]>("/roadmap/roles");
}

export function fetchRoadmap(roleSlug: string): Promise<DagRoadmapResponse> {
  return request<DagRoadmapResponse>(
    `/roadmap/${encodeURIComponent(roleSlug)}`,
  );
}

export function submitCheckIn(
  payload: CheckInRequest,
): Promise<CheckInResponse> {
  return request<CheckInResponse>("/roadmap/check-in", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
