import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function ExplorePage() {
  return (
    <Card className="space-y-2">
      <Badge tone="emerald">Teammate 2 Slot — feat/explore-compare</Badge>
      <h1 className="text-xl font-bold text-slate-900">
        World-of-Work &amp; Micro-Experiment Explorer
      </h1>
      <p className="text-sm text-slate-600">
        Filterable catalog of study streams and career roles with Day-in-the-Life reality checks,
        30-min micro-experiments, and Save-to-Compare via{" "}
        <code>GET /api/v1/options</code> &amp; <code>POST /api/v1/options/saved</code>.
      </p>
    </Card>
  );
}
