"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LogOut,
  Send,
} from "lucide-react";
import { api, getAuthToken, setAuthToken } from "@/lib/api";
import type {
  AssessmentQuestion,
  EducationStage,
  StudentConstraints,
  StudentProfile,
  User,
} from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AuthGateCard } from "@/components/assess/AuthGateCard";
import { ConstraintsReflectionsStep } from "@/components/assess/ConstraintsReflectionsStep";
import { SignalStep } from "@/components/assess/SignalStep";
import { WizardStepper, type WizardStepMeta } from "@/components/assess/WizardStepper";
import {
  buildReflectionPayloads,
  getReflectionDefinitions,
} from "@/components/assess/reflections";
import {
  BUDGET_TIER_OPTIONS,
  DIMENSION_META,
  EDUCATION_STAGES,
  EFFICACY_DIMENSIONS,
  INTEREST_DIMENSIONS,
  VALUES_DIMENSIONS,
  aggregateSignalScores,
  getStageLabel,
} from "@/components/assess/stageConfig";
import {
  isDemoProfile,
  submitAssessment,
} from "@/components/assess/assessmentApi";

const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 0, label: "Education Stage", shortLabel: "Stage" },
  { id: 1, label: "Interest Signal", shortLabel: "Interest" },
  { id: 2, label: "Confidence (Efficacy)", shortLabel: "Confidence" },
  { id: 3, label: "Core Values", shortLabel: "Values" },
  { id: 4, label: "Reflections & Study Setup", shortLabel: "Study" },
  { id: 5, label: "Review & Submit", shortLabel: "Submit" },
];

export default function AssessPage() {
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<EducationStage>("class_10");
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [questionsReloadKey, setQuestionsReloadKey] = useState(0);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [reflectionAnswers, setReflectionAnswers] = useState<
    Record<string, string>
  >({});
  const [constraints, setConstraints] = useState<StudentConstraints>({
    weekly_hours: 8,
    budget_tier: "free_only",
    preferred_pace: "steady",
    location_preference: "Any",
  });
  const [skills, setSkills] = useState<string[]>([]);

  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [signedInUser, setSignedInUser] = useState<User | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedProfile, setSavedProfile] = useState<StudentProfile | null>(null);

  useEffect(() => {
    const hasToken = Boolean(getAuthToken());
    setIsAuthenticated(hasToken);
    if (!hasToken) return;

    api
      .getProfile()
      .then((profile) => {
        if (isDemoProfile(profile)) return;
        setStage(profile.education_stage);
        setConstraints({
          weekly_hours: profile.constraints.weekly_hours ?? 8,
          budget_tier: profile.constraints.budget_tier ?? "free_only",
          preferred_pace: profile.constraints.preferred_pace ?? "steady",
          location_preference: profile.constraints.location_preference ?? "Any",
        });
        setSkills(profile.skills ?? []);
        if (profile.reflections.length > 0) {
          const nextRefl: Record<string, string> = {};
          for (const item of profile.reflections) {
            nextRefl[item.id] = item.answer;
          }
          setReflectionAnswers((prev) => ({ ...nextRefl, ...prev }));
        }
      })
      .catch(() => {
        // Ignore if profile has not been created yet (404) or backend is offline
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingQuestions(true);
    setQuestionsError(null);

    api
      .getQuestions(stage)
      .then((data) => {
        if (!cancelled) {
          setQuestions(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQuestionsError(
            err instanceof Error
              ? err.message
              : "Failed to load stage questions."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingQuestions(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [stage, questionsReloadKey]);

  const interestQuestions = useMemo(
    () => questions.filter((q) => q.signal_type === "interest"),
    [questions]
  );
  const efficacyQuestions = useMemo(
    () => questions.filter((q) => q.signal_type === "efficacy"),
    [questions]
  );
  const valuesQuestions = useMemo(
    () => questions.filter((q) => q.signal_type === "values"),
    [questions]
  );

  const aggregated = useMemo(
    () => aggregateSignalScores(questions, answers),
    [questions, answers]
  );

  function validateStep(targetStep: number): string | null {
    if (targetStep === 1) {
      if (loadingQuestions || interestQuestions.length === 0) {
        return "Interest questions are not loaded yet. Please wait or click Retry.";
      }
      const missing = interestQuestions.some((q) => !answers[q.id]);
      if (missing) {
        return "Please rate all 4 Interest statements before moving on.";
      }
    }
    if (targetStep === 2) {
      if (loadingQuestions || efficacyQuestions.length === 0) {
        return "Confidence (Self-Efficacy) questions are not loaded yet. Please wait or click Retry.";
      }
      const missing = efficacyQuestions.some((q) => !answers[q.id]);
      if (missing) {
        return "Please rate all 4 Confidence (Self-Efficacy) statements before moving on.";
      }
    }
    if (targetStep === 3) {
      if (loadingQuestions || valuesQuestions.length === 0) {
        return "Core Values questions are not loaded yet. Please wait or click Retry.";
      }
      const missing = valuesQuestions.some((q) => !answers[q.id]);
      if (missing) {
        return "Please rate all 4 Core Values statements before moving on.";
      }
    }
    if (targetStep === 4) {
      const prompts = getReflectionDefinitions(stage);
      const missingPrompt = prompts.some(
        (p) => (reflectionAnswers[p.id] ?? "").trim().length < 3
      );
      if (missingPrompt) {
        return "Please complete both short reflection prompts before reviewing.";
      }
      if (
        !Number.isInteger(constraints.weekly_hours) ||
        constraints.weekly_hours < 1 ||
        constraints.weekly_hours > 60
      ) {
        return "Weekly hours must be a whole number between 1 and 60.";
      }
      if (
        !["free_only", "low", "flexible"].includes(constraints.budget_tier)
      ) {
        return "Please select a budget tier.";
      }
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setShowValidationErrors(true);
      setValidationMessage(err);
      return;
    }
    setShowValidationErrors(false);
    setValidationMessage(null);
    setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1));
  }

  function handleBack() {
    setShowValidationErrors(false);
    setValidationMessage(null);
    setSubmitError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function handleFinalSubmit() {
    for (let checkStep = 1; checkStep <= 4; checkStep += 1) {
      const err = validateStep(checkStep);
      if (err) {
        setStep(checkStep);
        setShowValidationErrors(true);
        setValidationMessage(err);
        return;
      }
    }

    if (!getAuthToken()) {
      setIsAuthenticated(false);
      setSubmitError(
        "Please sign in or create an account above so we can save your profile."
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const reflections = buildReflectionPayloads(stage, reflectionAnswers);
      const result = await submitAssessment({
        education_stage: stage,
        interest_scores: aggregated.interest_scores,
        efficacy_scores: aggregated.efficacy_scores,
        values_scores: aggregated.values_scores,
        reflections,
        constraints: {
          weekly_hours: constraints.weekly_hours,
          budget_tier: constraints.budget_tier,
          preferred_pace: constraints.preferred_pace,
          location_preference: constraints.location_preference.trim() || "Any",
        },
        skills,
      });
      setSavedProfile(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save assessment.";
      setSubmitError(message);
      if (message.toLowerCase().includes("authentication") || message.includes("401")) {
        setAuthToken(null);
        setIsAuthenticated(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSignOut() {
    setAuthToken(null);
    setIsAuthenticated(false);
    setSignedInUser(null);
    setSavedProfile(null);
  }

  if (savedProfile) {
    return (
      <div className="space-y-6">
        <Card className="border-emerald-200 bg-emerald-50/50 space-y-4">
          <div className="flex items-center gap-2 text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            <Badge tone="emerald">Assessment Saved</Badge>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Your 3-Signal Interest &amp; Study Profile is Ready
          </h1>
          <p className="text-sm text-slate-700">{savedProfile.profile_summary}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
            >
              View Saved Profile <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Open XAI Advisor
            </Link>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSavedProfile(null);
                setStep(0);
              }}
            >
              Edit Answers
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const budgetLabel =
    BUDGET_TIER_OPTIONS.find((b) => b.value === constraints.budget_tier)
      ?.label ?? constraints.budget_tier;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="indigo">SCCT 3-Signal Assessment</Badge>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">
            Discover Your Interest, Confidence &amp; Values Profile
          </h1>
          <p className="text-sm text-slate-600">
            Tailored for {getStageLabel(stage)} — takes about 3 minutes and feeds Explainable AI recommendations.
          </p>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-2">
            <Badge tone="emerald">
              {signedInUser ? `Signed in: ${signedInUser.name}` : "Signed in"}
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
          </div>
        )}
      </div>

      <Card>
        <WizardStepper
          steps={WIZARD_STEPS}
          currentStep={step}
          onSelectStep={(target) => {
            setShowValidationErrors(false);
            setValidationMessage(null);
            setStep(target);
          }}
        />
      </Card>

      {questionsError && (
        <Card className="border-amber-200 bg-amber-50 text-sm text-amber-900 space-y-2">
          <p>
            Unable to load stage questions: {questionsError} — make sure the FastAPI backend is running on port 8000.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setQuestionsReloadKey((k) => k + 1)}
          >
            Retry
          </Button>
        </Card>
      )}

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Which education or career stage are you in right now?
            </h2>
            <p className="text-sm text-slate-600">
              Questions and reflection prompts adapt to your stage automatically.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {EDUCATION_STAGES.map((option) => {
              const selected = stage === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStage(option.value)}
                  className={`rounded-xl border p-5 text-left transition-colors ${
                    selected
                      ? "border-brand-600 bg-brand-50/70 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-slate-900">
                      {option.label}
                    </span>
                    {selected && <Badge tone="indigo">Selected</Badge>}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 1 &&
        (loadingQuestions ? (
          <Card className="text-sm text-slate-600">
            Loading {getStageLabel(stage)} interest questions...
          </Card>
        ) : interestQuestions.length === 0 ? (
          <Card className="border-amber-200 bg-amber-50 space-y-3 text-sm text-amber-900">
            <p>
              No Interest questions are available for {getStageLabel(stage)} right now.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQuestionsReloadKey((k) => k + 1)}
            >
              Retry Loading Questions
            </Button>
          </Card>
        ) : (
          <SignalStep
            signalTitle="Signal 1 of 3 — Interest"
            signalDescription="Rate how much each activity genuinely sparks your curiosity—even before worrying about difficulty or marks."
            tone="indigo"
            questions={interestQuestions}
            answers={answers}
            showValidationErrors={showValidationErrors}
            onAnswer={(id, rating) =>
              setAnswers((prev) => ({ ...prev, [id]: rating }))
            }
          />
        ))}

      {step === 2 &&
        (loadingQuestions ? (
          <Card className="text-sm text-slate-600">
            Loading {getStageLabel(stage)} confidence questions...
          </Card>
        ) : efficacyQuestions.length === 0 ? (
          <Card className="border-amber-200 bg-amber-50 space-y-3 text-sm text-amber-900">
            <p>
              No Confidence (Self-Efficacy) questions are available for {getStageLabel(stage)} right now.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQuestionsReloadKey((k) => k + 1)}
            >
              Retry Loading Questions
            </Button>
          </Card>
        ) : (
          <SignalStep
            signalTitle="Signal 2 of 3 — Self-Efficacy (Confidence)"
            signalDescription="Rate how confident you feel handling these tasks right now with steady effort. Gaps between interest and confidence are completely normal."
            tone="emerald"
            questions={efficacyQuestions}
            answers={answers}
            showValidationErrors={showValidationErrors}
            onAnswer={(id, rating) =>
              setAnswers((prev) => ({ ...prev, [id]: rating }))
            }
          />
        ))}

      {step === 3 &&
        (loadingQuestions ? (
          <Card className="text-sm text-slate-600">
            Loading {getStageLabel(stage)} values questions...
          </Card>
        ) : valuesQuestions.length === 0 ? (
          <Card className="border-amber-200 bg-amber-50 space-y-3 text-sm text-amber-900">
            <p>
              No Core Values questions are available for {getStageLabel(stage)} right now.
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setQuestionsReloadKey((k) => k + 1)}
            >
              Retry Loading Questions
            </Button>
          </Card>
        ) : (
          <SignalStep
            signalTitle="Signal 3 of 3 — Core Values"
            signalDescription="Rate what matters most to you when comparing streams, degrees, or career paths."
            tone="amber"
            questions={valuesQuestions}
            answers={answers}
            showValidationErrors={showValidationErrors}
            onAnswer={(id, rating) =>
              setAnswers((prev) => ({ ...prev, [id]: rating }))
            }
          />
        ))}

      {step === 4 && (
        <ConstraintsReflectionsStep
          stage={stage}
          reflectionAnswers={reflectionAnswers}
          constraints={constraints}
          skills={skills}
          showValidationErrors={showValidationErrors}
          onReflectionChange={(id, answer) =>
            setReflectionAnswers((prev) => ({ ...prev, [id]: answer }))
          }
          onConstraintsChange={setConstraints}
          onSkillsChange={setSkills}
        />
      )}

      {step === 5 && (
        <div className="space-y-5">
          {!isAuthenticated && (
            <AuthGateCard
              defaultStage={stage}
              title="Sign in or create an account to save your assessment"
              subtitle="Your answers and reflections are preserved below—authenticate once and click Submit."
              onAuthenticated={(user) => {
                setIsAuthenticated(true);
                setSignedInUser(user);
                setSubmitError(null);
              }}
            />
          )}

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge tone="indigo">Review Before Submitting</Badge>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">
                  {getStageLabel(stage)} Assessment Summary
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Normalized 0–100% SCCT signals
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                <div className="text-xs font-semibold text-indigo-700">
                  Interest
                </div>
                {INTEREST_DIMENSIONS.map((dim) => (
                  <div
                    key={dim}
                    className="flex justify-between text-xs text-slate-700"
                  >
                    <span>{DIMENSION_META[dim]?.label ?? dim}</span>
                    <span className="font-semibold">
                      {Math.round((aggregated.interest_scores[dim] ?? 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                <div className="text-xs font-semibold text-emerald-700">
                  Confidence (Efficacy)
                </div>
                {EFFICACY_DIMENSIONS.map((dim) => (
                  <div
                    key={dim}
                    className="flex justify-between text-xs text-slate-700"
                  >
                    <span>{DIMENSION_META[dim]?.label ?? dim}</span>
                    <span className="font-semibold">
                      {Math.round((aggregated.efficacy_scores[dim] ?? 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                <div className="text-xs font-semibold text-amber-700">
                  Core Values
                </div>
                {VALUES_DIMENSIONS.map((dim) => (
                  <div
                    key={dim}
                    className="flex justify-between text-xs text-slate-700"
                  >
                    <span>{DIMENSION_META[dim]?.label ?? dim}</span>
                    <span className="font-semibold">
                      {Math.round((aggregated.values_scores[dim] ?? 0) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 border-t border-slate-100 pt-3 text-xs">
              <div>
                <span className="font-semibold text-slate-700">
                  Weekly Study Hours:{" "}
                </span>
                <span className="text-slate-900">
                  {constraints.weekly_hours} hrs/week
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">
                  Budget Tier:{" "}
                </span>
                <span className="text-slate-900">{budgetLabel}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-700">
                Reflections
              </div>
              {getReflectionDefinitions(stage).map((def) => (
                <div
                  key={def.id}
                  className="rounded-lg bg-slate-50 p-2.5 text-xs space-y-1"
                >
                  <div className="font-medium text-slate-700">{def.prompt}</div>
                  <div className="text-slate-900">
                    {reflectionAnswers[def.id]?.trim() || "—"}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {validationMessage && (
        <Card className="border-amber-200 bg-amber-50 text-xs font-medium text-amber-900">
          {validationMessage}
        </Card>
      )}

      {submitError && (
        <Card className="border-amber-200 bg-amber-50 text-xs font-medium text-amber-900">
          {submitError}
        </Card>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="secondary"
          disabled={step === 0 || submitting}
          onClick={handleBack}
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </Button>

        {step < WIZARD_STEPS.length - 1 ? (
          <Button
            type="button"
            disabled={
              (step === 1 && (loadingQuestions || interestQuestions.length === 0)) ||
              (step === 2 && (loadingQuestions || efficacyQuestions.length === 0)) ||
              (step === 3 && (loadingQuestions || valuesQuestions.length === 0))
            }
            onClick={handleNext}
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            type="button"
            disabled={submitting || !isAuthenticated}
            onClick={handleFinalSubmit}
          >
            <Send className="h-4 w-4" />
            {submitting ? "Saving Profile..." : "Submit Assessment"}
          </Button>
        )}
      </div>
    </div>
  );
}
