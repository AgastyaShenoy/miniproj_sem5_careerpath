import { api, getAuthToken } from "@/lib/api";
import type {
  CASVECompareItem,
  CareerOption,
  EducationStage,
  SavedOption,
} from "@/lib/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export type StageFilter = EducationStage | "all";

export const STAGE_OPTIONS: { value: StageFilter; label: string }[] = [
  { value: "all", label: "All Stages" },
  { value: "class_10", label: "Class 10" },
  { value: "class_11_12", label: "Class 11–12" },
  { value: "college", label: "College / UG" },
  { value: "graduate", label: "Graduate" },
];

export const STAGE_LABELS: Record<EducationStage, string> = {
  class_10: "Class 10",
  class_11_12: "Class 11–12",
  college: "College / UG",
  graduate: "Graduate",
};

export async function fetchFilteredOptions(params: {
  stage?: StageFilter;
  category?: string;
  q?: string;
}): Promise<CareerOption[]> {
  const stage = params.stage && params.stage !== "all" ? params.stage : undefined;
  const category =
    params.category && params.category !== "All" ? params.category.trim() : undefined;
  const q = params.q?.trim() || undefined;

  if (!category && !q) {
    return api.listOptions(stage);
  }

  const search = new URLSearchParams();
  if (stage) search.set("stage", stage);
  if (category) search.set("category", category);
  if (q) search.set("q", q);

  const res = await fetch(`${API_BASE}/options?${search.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Failed to load options (${res.status})`);
  }
  return res.json() as Promise<CareerOption[]>;
}

export async function fetchSavedOptions(): Promise<SavedOption[]> {
  return api.getSavedOptions();
}

export async function saveOptionToCompare(payload: {
  option_id: number;
  notes?: string;
  priority_rank?: number;
}): Promise<SavedOption> {
  return api.saveOption(payload);
}

export async function deleteSavedOption(savedId: number): Promise<void> {
  const token = getAuthToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/options/saved/${savedId}`, {
    method: "DELETE",
    headers,
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `Failed to remove option (${res.status})`);
  }
}

export async function fetchCompareMatrix(): Promise<{ items: CASVECompareItem[] }> {
  return api.getCompareMatrix();
}

export function isAuthError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("authentication required") ||
    msg.includes("invalid or expired") ||
    msg.includes("401")
  );
}
