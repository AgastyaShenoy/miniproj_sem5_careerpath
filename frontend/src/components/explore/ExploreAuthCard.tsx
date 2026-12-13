"use client";

import { useState } from "react";
import { Lock, LogIn, UserPlus, X } from "lucide-react";
import { api, setAuthToken } from "@/lib/api";
import type { EducationStage, User } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { STAGE_OPTIONS } from "./exploreApi";

interface ExploreAuthCardProps {
  title?: string;
  subtitle?: string;
  onAuthenticated: (user: User) => void;
  onCancel?: () => void;
}

export function ExploreAuthCard({
  title = "Sign in or create a free account to save your shortlist",
  subtitle = "Your saved options and CASVE decision notes stay linked to your student account.",
  onAuthenticated,
  onCancel,
}: ExploreAuthCardProps) {
  const [mode, setMode] = useState<"register" | "login">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<EducationStage>("class_10");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Please enter your name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const res =
        mode === "register"
          ? await api.register({
              name: name.trim(),
              email: trimmedEmail,
              password,
              education_stage: stage,
            })
          : await api.login({
              email: trimmedEmail,
              password,
            });
      setAuthToken(res.access_token);
      onAuthenticated(res.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border-indigo-200 bg-indigo-50/40 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="indigo">
              <Lock className="mr-1 h-3 w-3" />
              Account Required for Shortlist
            </Badge>
          </div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-600">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                mode === "register"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                mode === "login"
                  ? "bg-brand-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign In
            </button>
          </div>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Dismiss sign in panel"
              className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
        {mode === "register" && (
          <>
            <div>
              <label
                htmlFor="explore-auth-name"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="explore-auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Harsh Sharma"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="explore-auth-stage"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Education Stage
              </label>
              <select
                id="explore-auth-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as EducationStage)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              >
                {STAGE_OPTIONS.filter((s) => s.value !== "all").map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="explore-auth-email"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="explore-auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="explore-auth-password"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="explore-auth-password"
            type="password"
            required
            minLength={mode === "register" ? 6 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "register" ? "At least 6 characters" : "Enter password"}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        {error && (
          <div className="sm:col-span-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {error}
          </div>
        )}

        <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-1">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={submitting}>
            {mode === "register" ? (
              <>
                <UserPlus className="h-4 w-4" />
                {submitting ? "Creating account..." : "Create Account & Continue"}
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                {submitting ? "Signing in..." : "Sign In & Continue"}
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
