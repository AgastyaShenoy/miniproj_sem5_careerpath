"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  Layers,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { getAuthToken, setAuthToken } from "@/lib/api";
import type { CASVECompareItem, SavedOption, User } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CasveMatrixTable } from "@/components/explore/CasveMatrixTable";
import { ExploreAuthCard } from "@/components/explore/ExploreAuthCard";
import {
  deleteSavedOption,
  fetchCompareMatrix,
  fetchSavedOptions,
  isAuthError,
  saveOptionToCompare,
} from "@/components/explore/exploreApi";

export default function ComparePage() {
  const [items, setItems] = useState<CASVECompareItem[]>([]);
  const [savedByOptionId, setSavedByOptionId] = useState<Record<number, SavedOption>>({});
  const [draftNotes, setDraftNotes] = useState<Record<number, string>>({});
  const [draftRanks, setDraftRanks] = useState<Record<number, number>>({});

  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [savingOptionId, setSavingOptionId] = useState<number | null>(null);
  const [recentlySavedId, setRecentlySavedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMatrix = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setNeedsAuth(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [compareRes, savedRes] = await Promise.all([
        fetchCompareMatrix(),
        fetchSavedOptions(),
      ]);

      setItems(compareRes.items);
      const savedMap: Record<number, SavedOption> = {};
      const nextNotes: Record<number, string> = {};
      const nextRanks: Record<number, number> = {};

      for (const s of savedRes) {
        savedMap[s.option.id] = s;
        nextNotes[s.option.id] = s.notes ?? "";
        nextRanks[s.option.id] = s.priority_rank;
      }
      for (const item of compareRes.items) {
        if (nextNotes[item.option.id] === undefined) {
          nextNotes[item.option.id] = item.notes ?? "";
        }
      }

      setSavedByOptionId(savedMap);
      setDraftNotes(nextNotes);
      setDraftRanks(nextRanks);
      setNeedsAuth(false);
    } catch (err) {
      if (isAuthError(err)) {
        setAuthToken(null);
        setNeedsAuth(true);
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to load CASVE comparison matrix."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMatrix();
  }, [loadMatrix]);

  const summary = useMemo(() => {
    if (items.length === 0) return null;
    const topFit = items.reduce((best, curr) =>
      curr.fit_score > best.fit_score ? curr : best
    );
    const mostBackups = items.reduce((best, curr) =>
      curr.option.backup_paths.length > best.option.backup_paths.length ? curr : best
    );
    const lowestCost =
      items.find((i) => i.cost_barrier.toLowerCase().startsWith("low")) ?? items[0];
    return { topFit, mostBackups, lowestCost };
  }, [items]);

  async function handleSaveItem(optionId: number) {
    setSavingOptionId(optionId);
    setError(null);
    try {
      const notes = draftNotes[optionId] ?? "";
      const priorityRank =
        draftRanks[optionId] ?? savedByOptionId[optionId]?.priority_rank ?? 1;

      await saveOptionToCompare({
        option_id: optionId,
        notes,
        priority_rank: priorityRank,
      });

      setRecentlySavedId(optionId);
      await loadMatrix();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save personal notes.");
    } finally {
      setSavingOptionId(null);
    }
  }

  async function handleRemoveItem(optionId: number) {
    const saved = savedByOptionId[optionId];
    if (!saved) return;
    setSavingOptionId(optionId);
    setError(null);
    try {
      await deleteSavedOption(saved.id);
      await loadMatrix();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove option.");
    } finally {
      setSavingOptionId(null);
    }
  }

  async function handleAuthenticated(_user: User) {
    setNeedsAuth(false);
    await loadMatrix();
  }

  function handleSignOut() {
    setAuthToken(null);
    setItems([]);
    setSavedByOptionId({});
    setNeedsAuth(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="emerald">CASVE Decision Matrix</Badge>
            <Badge tone="indigo">Valuing &amp; Execution</Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            CASVE Decision Matrix (Side-by-Side Compare)
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Weigh your shortlisted paths across Fit Score, Difficulty, Cost Barrier, and
            Backup Flexibility, and record personal notes before committing to a roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!needsAuth && (
            <>
              <Button type="button" variant="secondary" onClick={() => void loadMatrix()}>
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
              <Button type="button" variant="ghost" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </>
          )}
          <Link href="/explore">
            <Button type="button" variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Explore Options
            </Button>
          </Link>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <Card className="border-amber-200 bg-amber-50 text-sm text-amber-900">
          {error}
        </Card>
      )}

      {/* Auth Gate */}
      {needsAuth ? (
        <ExploreAuthCard
          title="Sign in or create an account to view your CASVE Decision Matrix"
          subtitle="Compare your shortlisted paths side by side and save personal decision notes."
          onAuthenticated={handleAuthenticated}
        />
      ) : loading ? (
        <Card className="text-sm text-slate-600">
          Loading your CASVE Decision Matrix...
        </Card>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center space-y-3 py-12 text-center">
          <Layers className="h-9 w-9 text-brand-600" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Your CASVE shortlist is empty
            </h2>
            <p className="max-w-md text-sm text-slate-600">
              Head over to the World-of-Work Explorer, try a 30-min micro-experiment, and click{" "}
              <strong>Save to Compare</strong> on 2 or more paths to compare them side by side.
            </p>
          </div>
          <Link href="/explore">
            <Button type="button" variant="primary">
              <Compass className="h-4 w-4" />
              Browse World-of-Work Explorer
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Summary Strip */}
          {summary && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Trophy className="h-4 w-4" />
                  Highest SCCT Fit
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {summary.topFit.option.title}
                </div>
                <div className="text-xs text-slate-600">
                  {summary.topFit.fit_score}% overall match with your profile
                </div>
              </Card>

              <Card className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                  <ShieldCheck className="h-4 w-4" />
                  Lowest Cost Barrier
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {summary.lowestCost.option.title}
                </div>
                <div className="text-xs text-slate-600">
                  {summary.lowestCost.cost_barrier}
                </div>
              </Card>

              <Card className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                  Most Backup Optionality
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {summary.mostBackups.option.title}
                </div>
                <div className="text-xs text-slate-600">
                  {summary.mostBackups.backup_flexibility}
                </div>
              </Card>
            </div>
          )}

          {/* Side-by-side CASVE Decision Matrix */}
          <CasveMatrixTable
            items={items}
            savedByOptionId={savedByOptionId}
            draftNotes={draftNotes}
            draftRanks={draftRanks}
            savingOptionId={savingOptionId}
            recentlySavedId={recentlySavedId}
            onChangeNote={(optionId, value) => {
              setRecentlySavedId(null);
              setDraftNotes((prev) => ({ ...prev, [optionId]: value }));
            }}
            onChangeRank={(optionId, rank) => {
              setRecentlySavedId(null);
              setDraftRanks((prev) => ({ ...prev, [optionId]: rank }));
            }}
            onSaveItem={handleSaveItem}
            onRemoveItem={handleRemoveItem}
          />
        </>
      )}
    </div>
  );
}
