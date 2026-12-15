"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Filter,
  Layers,
  LogOut,
  Search,
  Sparkles,
} from "lucide-react";
import { getAuthToken, setAuthToken } from "@/lib/api";
import type { CareerOption, SavedOption, User } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ExploreAuthCard } from "@/components/explore/ExploreAuthCard";
import { OptionDetailCard } from "@/components/explore/OptionDetailCard";
import {
  STAGE_OPTIONS,
  deleteSavedOption,
  fetchFilteredOptions,
  fetchSavedOptions,
  isAuthError,
  saveOptionToCompare,
  type StageFilter,
} from "@/components/explore/exploreApi";

export default function ExplorePage() {
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [allOptions, setAllOptions] = useState<CareerOption[]>([]);
  const [options, setOptions] = useState<CareerOption[]>([]);
  const [savedByOptionId, setSavedByOptionId] = useState<Record<number, SavedOption>>({});

  const [loading, setLoading] = useState(true);
  const [savingOptionId, setSavingOptionId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [hasToken, setHasToken] = useState(false);
  const [showAuthCard, setShowAuthCard] = useState(false);
  const [pendingSave, setPendingSave] = useState<{
    option: CareerOption;
    note?: string;
  } | null>(null);

  const loadSavedShortlist = useCallback(async () => {
    const token = getAuthToken();
    setHasToken(Boolean(token));
    if (!token) {
      setSavedByOptionId({});
      return;
    }
    try {
      const saved = await fetchSavedOptions();
      const map: Record<number, SavedOption> = {};
      for (const item of saved) {
        map[item.option.id] = item;
      }
      setSavedByOptionId(map);
    } catch (err) {
      if (isAuthError(err)) {
        setAuthToken(null);
        setHasToken(false);
        setSavedByOptionId({});
      }
    }
  }, []);

  useEffect(() => {
    void loadSavedShortlist();
    // Populate full category list once from backend
    void fetchFilteredOptions({})
      .then((data) => setAllOptions(data))
      .catch(() => {
        // Primary load effect handles and displays connection errors
      });
  }, [loadSavedShortlist]);

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchFilteredOptions({
          stage: stageFilter,
          category: categoryFilter,
        });
        if (!active) return;
        setOptions(data);
        if (stageFilter === "all" && categoryFilter === "All") {
          setAllOptions(data);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load World-of-Work options."
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadOptions();
    return () => {
      active = false;
    };
  }, [stageFilter, categoryFilter]);

  const categories = useMemo(() => {
    const source =
      stageFilter === "all"
        ? allOptions
        : allOptions.filter((opt) => opt.stage === stageFilter);
    const unique = Array.from(new Set(source.map((opt) => opt.category)));
    return ["All", ...unique];
  }, [allOptions, stageFilter]);

  const visibleOptions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) return options;
    return options.filter(
      (opt) =>
        opt.title.toLowerCase().includes(needle) ||
        opt.summary.toLowerCase().includes(needle) ||
        opt.category.toLowerCase().includes(needle) ||
        opt.required_skills.some((s) => s.toLowerCase().includes(needle)) ||
        opt.backup_paths.some((p) => p.toLowerCase().includes(needle))
    );
  }, [options, searchQuery]);

  const savedCount = Object.keys(savedByOptionId).length;

  async function executeSave(option: CareerOption, reflectionNote?: string) {
    setSavingOptionId(option.id);
    setError(null);
    setStatusMessage(null);
    try {
      const existing = savedByOptionId[option.id];
      const nextRank = existing?.priority_rank ?? Math.min(10, savedCount + 1);
      const nextNotes =
        reflectionNote !== undefined ? reflectionNote : (existing?.notes ?? "");

      const saved = await saveOptionToCompare({
        option_id: option.id,
        notes: nextNotes,
        priority_rank: nextRank,
      });

      setSavedByOptionId((prev) => ({ ...prev, [option.id]: saved }));
      setStatusMessage(`Saved "${option.title}" to your CASVE Decision Matrix.`);
    } catch (err) {
      if (isAuthError(err)) {
        setAuthToken(null);
        setHasToken(false);
        setPendingSave({ option, note: reflectionNote });
        setShowAuthCard(true);
      } else {
        setError(err instanceof Error ? err.message : "Failed to save option.");
      }
    } finally {
      setSavingOptionId(null);
    }
  }

  async function handleSaveToCompare(option: CareerOption, reflectionNote?: string) {
    if (!getAuthToken()) {
      setPendingSave({ option, note: reflectionNote });
      setShowAuthCard(true);
      return;
    }
    await executeSave(option, reflectionNote);
  }

  async function handleRemoveSaved(option: CareerOption) {
    const existing = savedByOptionId[option.id];
    if (!existing) return;
    setSavingOptionId(option.id);
    setError(null);
    setStatusMessage(null);
    try {
      await deleteSavedOption(existing.id);
      setSavedByOptionId((prev) => {
        const next = { ...prev };
        delete next[option.id];
        return next;
      });
      setStatusMessage(`Removed "${option.title}" from your compare shortlist.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove saved option.");
    } finally {
      setSavingOptionId(null);
    }
  }

  async function handleAuthenticated(_user: User) {
    setShowAuthCard(false);
    setHasToken(true);
    await loadSavedShortlist();
    if (pendingSave) {
      const toSave = pendingSave;
      setPendingSave(null);
      await executeSave(toSave.option, toSave.note);
    }
  }

  function handleSignOut() {
    setAuthToken(null);
    setHasToken(false);
    setSavedByOptionId({});
    setStatusMessage("Signed out. Sign back in anytime to access your shortlist.");
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge tone="emerald">World-of-Work Explorer</Badge>
            <Badge tone="indigo">SCCT Micro-Experiments</Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            World-of-Work &amp; Micro-Experiment Explorer
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Inspect realistic Day-in-the-Life expectations, entrance and backup paths, and try
            a low-risk 30-min micro-experiment before shortlisting options into your CASVE Matrix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasToken ? (
            <Button type="button" variant="ghost" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAuthCard((prev) => !prev)}
            >
              Sign In to Shortlist
            </Button>
          )}

          <Link href="/compare">
            <Button type="button" variant="primary">
              <Layers className="h-4 w-4" />
              CASVE Compare ({savedCount})
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Inline Auth Gate when user tries to save without token */}
      {showAuthCard && (
        <ExploreAuthCard
          title={
            pendingSave
              ? `Sign in or register to save "${pendingSave.option.title}"`
              : "Sign in or create a free account to save options to Compare"
          }
          onAuthenticated={handleAuthenticated}
          onCancel={() => {
            setShowAuthCard(false);
            setPendingSave(null);
          }}
        />
      )}

      {/* Status & Error Banners */}
      {statusMessage && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-200 bg-emerald-50 py-3 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            <span>{statusMessage}</span>
          </div>
          <Link
            href="/compare"
            className="text-xs font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            Open CASVE Decision Matrix →
          </Link>
        </Card>
      )}

      {error && (
        <Card className="border-amber-200 bg-amber-50 text-sm text-amber-900">
          {error} — make sure the FastAPI backend is running on port 8000.
        </Card>
      )}

      {/* Filter Bar */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Filter className="h-4 w-4 text-brand-600" />
            <span>Filter by Education Stage &amp; Category</span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, skills, backup paths..."
              aria-label="Search career options"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Stage Pills */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-500">Education Stage</div>
          <div className="flex flex-wrap gap-2">
            {STAGE_OPTIONS.map((stage) => {
              const active = stageFilter === stage.value;
              return (
                <Button
                  key={stage.value}
                  type="button"
                  variant={active ? "primary" : "secondary"}
                  onClick={() => {
                    setStageFilter(stage.value);
                    setCategoryFilter("All");
                  }}
                  className="px-3 py-1.5 text-xs"
                >
                  {stage.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Category Pills */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-500">Category</div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{visibleOptions.length}</strong>{" "}
          {visibleOptions.length === 1 ? "option" : "options"}
        </span>
        {(stageFilter !== "all" || categoryFilter !== "All" || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setStageFilter("all");
              setCategoryFilter("All");
              setSearchQuery("");
            }}
            className="font-medium text-brand-600 hover:underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Options List */}
      {loading ? (
        <Card className="text-sm text-slate-600">
          Loading World-of-Work options...
        </Card>
      ) : visibleOptions.length === 0 ? (
        <Card className="flex flex-col items-center justify-center space-y-3 py-10 text-center">
          <Compass className="h-8 w-8 text-slate-400" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              No options match this filter yet
            </h2>
            <p className="text-xs text-slate-600">
              Try clearing your search or switching back to All Stages to explore seeded paths.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setStageFilter("all");
              setCategoryFilter("All");
              setSearchQuery("");
            }}
          >
            Show All Stages
          </Button>
        </Card>
      ) : (
        <div className="space-y-5">
          {visibleOptions.map((option) => (
            <OptionDetailCard
              key={option.id}
              option={option}
              isSaved={Boolean(savedByOptionId[option.id])}
              isSaving={savingOptionId === option.id}
              onSaveToCompare={handleSaveToCompare}
              onRemoveSaved={handleRemoveSaved}
            />
          ))}
        </div>
      )}
    </div>
  );
}
