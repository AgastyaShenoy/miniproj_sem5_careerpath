"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MilestoneDetailPanel } from "@/components/roadmap/MilestoneDetailPanel";
import { RoadmapDagCanvas } from "@/components/roadmap/RoadmapDagCanvas";
import { SkillGapHeader } from "@/components/roadmap/SkillGapHeader";
import {
  fetchRoadmap,
  fetchRoles,
  hasAuthToken,
  submitCheckIn,
} from "@/components/roadmap/roadmapApi";
import type {
  DagRoadmapResponse,
  RoleSummary,
} from "@/components/roadmap/types";

const FALLBACK_ROLE = "software-engineer";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function RoadmapPage() {
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<DagRoadmapResponse | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [checkInError, setCheckInError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const activeRole = useRef<string | null>(null);

  // Read after mount so server and client markup match.
  useEffect(() => {
    setIsAuthenticated(hasAuthToken());
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadRoles() {
      // A failed or empty role list still falls back to the default role.
      const available = await fetchRoles().catch((): RoleSummary[] => []);
      if (cancelled) return;
      setRoles(available);
      setSelectedRole(
        (current) => current ?? available[0]?.slug ?? FALLBACK_ROLE,
      );
    }

    void loadRoles();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    if (!selectedRole) return;
    const role = selectedRole;
    let cancelled = false;
    activeRole.current = role;

    async function loadRoadmap() {
      setIsLoading(true);
      setLoadError(null);
      setCheckInError(null);
      setRoadmap(null);
      setSelectedNodeId(null);
      try {
        const data = await fetchRoadmap(role);
        if (cancelled) return;
        setRoadmap(data);
        setSelectedNodeId(data.nodes[0]?.id ?? null);
      } catch (error) {
        if (!cancelled) setLoadError(errorMessage(error));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadRoadmap();
    return () => {
      cancelled = true;
    };
  }, [selectedRole, attempt]);

  async function handleCheckIn(
    milestoneId: string,
    completed: boolean,
    confidence: number,
  ) {
    const role = selectedRole;
    if (!role || isSubmitting) return;
    if (!hasAuthToken()) {
      setIsAuthenticated(false);
      setCheckInError("Sign in to save your check-in.");
      return;
    }

    setIsSubmitting(true);
    setCheckInError(null);
    try {
      const response = await submitCheckIn({
        role_slug: role,
        milestone_id: milestoneId,
        completed,
        confidence,
      });
      // Ignore the reply if the user has switched roles meanwhile.
      if (activeRole.current === role) setRoadmap(response.roadmap);
    } catch (error) {
      if (activeRole.current === role) setCheckInError(errorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const nodes = roadmap?.nodes ?? [];
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const bridges = nodes.filter((n) => n.needs_remediation === true);
  const retry = () => setAttempt((n) => n + 1);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6">
      {isLoading && (
        <Card className="p-8 text-center" role="status">
          Loading your roadmap…
        </Card>
      )}

      {!isLoading && loadError && (
        <Card className="space-y-4 p-8 text-center" role="alert">
          <h1 className="text-lg font-semibold">
            {roles.length === 0
              ? "No roles available"
              : "Couldn’t load this roadmap"}
          </h1>
          <p className="text-sm">{loadError}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={retry}>Try again</Button>
            {roles
              .filter((r) => r.slug !== selectedRole)
              .map((r) => (
                <Button
                  key={r.slug}
                  variant="outline"
                  onClick={() => setSelectedRole(r.slug)}
                >
                  {r.slug}
                </Button>
              ))}
          </div>
        </Card>
      )}

      {!isLoading && roadmap && selectedRole && (
        <>
          <SkillGapHeader
            roadmap={roadmap}
            selectedRole={selectedRole}
            onSelectRole={setSelectedRole}
          />

          {bridges.length > 0 && (
            <Card
              className="space-y-3 border-amber-500 p-4"
              role="region"
              aria-label="Active remediation bridges"
            >
              <h2 className="font-semibold">Active Remediation Bridges</h2>
              <p className="text-sm">
                Select a milestone to review its bridge.
              </p>
              <div className="flex flex-wrap gap-2">
                {bridges.map((node) => (
                  <Button
                    key={node.id}
                    size="sm"
                    variant="outline"
                    aria-pressed={node.id === selectedNodeId}
                    onClick={() => setSelectedNodeId(node.id)}
                  >
                    {node.title}
                  </Button>
                ))}
              </div>
            </Card>
          )}

          {checkInError && (
            <Card className="border-red-500 p-4 text-sm" role="alert">
              {checkInError}
            </Card>
          )}

          {nodes.length === 0 ? (
            <Card className="space-y-4 p-8 text-center">
              <p>This role has no milestones yet.</p>
              <Button onClick={retry}>Reload</Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="min-h-[540px] min-w-0 lg:col-span-8">
                <RoadmapDagCanvas
                  nodes={nodes}
                  edges={roadmap.edges}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={setSelectedNodeId}
                />
              </div>
              <div className="min-w-0 lg:col-span-4">
                <MilestoneDetailPanel
                  key={selectedNode?.id ?? "none"}
                  node={selectedNode}
                  allNodes={nodes}
                  isSubmitting={isSubmitting}
                  isAuthenticated={isAuthenticated}
                  onCheckIn={handleCheckIn}
                />
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}