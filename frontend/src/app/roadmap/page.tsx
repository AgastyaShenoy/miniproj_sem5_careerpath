import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function RoadmapPage() {
  return (
    <Card className="space-y-2">
      <Badge tone="amber">Teammate 3 Slot — feat/roadmap-dag</Badge>
      <h1 className="text-xl font-bold text-slate-900">
        Adaptive Skill-Gap &amp; Scaffolded DAG Roadmap
      </h1>
      <p className="text-sm text-slate-600">
        Interactive React Flow DAG with milestone completion, 1–5 Confidence Check-ins, and
        soft-DAG remediation bridge cards via <code>GET /api/v1/roadmap/:roleSlug</code> &amp;{" "}
        <code>POST /api/v1/roadmap/check-in</code>.
      </p>
    </Card>
  );
}
