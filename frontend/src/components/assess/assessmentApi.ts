import { getAuthToken } from "@/lib/api";
import type {
  EducationStage,
  ReflectionPrompt,
  StudentConstraints,
  StudentProfile,
} from "@/lib/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export interface AssessmentSubmissionPayload {
  education_stage: EducationStage;
  interest_scores: Record<string, number>;
  efficacy_scores: Record<string, number>;
  values_scores: Record<string, number>;
  reflections: ReflectionPrompt[];
  constraints: StudentConstraints;
  academic_marks?: Record<string, number>;
  skills?: string[];
}

function formatErrorDetail(detail: unknown, status: number): string {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => {
        if (item && typeof item === "object" && "msg" in item) {
          return String((item as { msg: unknown }).msg);
        }
        return "";
      })
      .filter(Boolean);
    if (messages.length > 0) {
      return messages.join("; ");
    }
  }
  return `Submission failed (${status})`;
}

export async function submitAssessment(
  payload: AssessmentSubmissionPayload
): Promise<StudentProfile> {
  const token = getAuthToken();
  if (!token) {
    throw new Error(
      "Authentication required. Please sign in or create an account to save your assessment."
    );
  }

  const res = await fetch(`${API_BASE}/assessment/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(formatErrorDetail(body.detail, res.status));
  }

  return res.json() as Promise<StudentProfile>;
}

/**
 * Guest requests to GET /assessment/profile return a demo payload with updated_at: null.
 * Use this guard so demo data is never labeled as a student's saved personal profile.
 */
export function isDemoProfile(profile: StudentProfile): boolean {
  return !getAuthToken() || !profile.updated_at;
}
