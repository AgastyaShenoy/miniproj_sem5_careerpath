"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, RefreshCw } from "lucide-react";
import { api, setAuthToken } from "@/lib/api";
import type { StudentProfile, User } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AuthGateCard } from "@/components/assess/AuthGateCard";
import { ProfileSummaryView } from "@/components/assess/ProfileSummaryView";
import { isDemoProfile } from "@/components/assess/assessmentApi";

export default function ProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const data = await api.getProfile();
      setProfile(data);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to load student profile.";
      if (msg.toLowerCase().includes("not found")) {
        setNotFound(true);
        setProfile(null);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  function handleSignOut() {
    setAuthToken(null);
    setUser(null);
    void loadProfile();
  }

  const hasSavedPersonalProfile = Boolean(
    !loading && !error && !notFound && profile && !isDemoProfile(profile)
  );
  const demoMode = Boolean(
    !loading && !error && !notFound && profile && isDemoProfile(profile)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="indigo">SCCT Student Profile</Badge>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
            Interest &amp; Study Profile
          </h1>
          <p className="text-sm text-slate-600">
            Review your 3-signal assessment breakdown, reflections, and weekly study constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasSavedPersonalProfile && (
            <>
              <Badge tone="emerald">
                {user ? `Signed in: ${user.name}` : "Signed in"}
              </Badge>
              <Button
                type="button"
                variant="ghost"
                onClick={handleSignOut}
                className="text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          )}
          {demoMode && <Badge tone="amber">Demo Preview</Badge>}
          {notFound && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleSignOut}
              className="text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadProfile()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {loading && (
        <Card className="text-sm text-slate-600">
          Loading your Interest &amp; Study Profile...
        </Card>
      )}

      {!loading && error && (
        <Card className="border-amber-200 bg-amber-50 space-y-3 text-sm text-amber-900">
          <p>
            {error} — make sure the FastAPI backend is running on port 8000.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadProfile()}
          >
            Try Again
          </Button>
        </Card>
      )}

      {!loading && notFound && (
        <Card className="space-y-3">
          <Badge tone="amber">Profile Not Created Yet</Badge>
          <h2 className="text-lg font-semibold text-slate-900">
            No saved assessment profile found for your account
          </h2>
          <p className="text-sm text-slate-600">
            Complete the 3-signal SCCT assessment to save your Interest, Confidence, Values, reflections, and weekly study constraints.
          </p>
          <div className="pt-1">
            <Link
              href="/assess"
              className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Start 3-Signal Assessment
            </Link>
          </div>
        </Card>
      )}

      {!loading && !error && !notFound && profile && (
        <>
          {demoMode && (
            <div className="space-y-4">
              <Card className="border-amber-200 bg-amber-50/70 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="amber">Demo Preview Only — Not Saved Data</Badge>
                  <Link
                    href="/assess"
                    className="text-xs font-semibold text-brand-700 hover:underline"
                  >
                    Take 3-Signal Assessment →
                  </Link>
                </div>
                <p className="text-sm text-amber-950">
                  You are currently viewing the guest demo profile returned by the server. Sign in or create an account below, or complete the assessment to save your own personalized profile.
                </p>
              </Card>

              <AuthGateCard
                title="Sign in or register to view your saved profile"
                subtitle="Already completed an assessment? Sign in to load your persisted signals, reflections, and study constraints."
                onAuthenticated={(authedUser) => {
                  setUser(authedUser);
                  void loadProfile();
                }}
              />
            </div>
          )}

          <ProfileSummaryView profile={profile} isDemo={demoMode} />
        </>
      )}
    </div>
  );
}
