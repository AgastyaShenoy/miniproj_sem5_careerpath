import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function ComparePage() {
  return (
    <Card className="space-y-2">
      <Badge tone="emerald">Teammate 2 Slot — feat/explore-compare</Badge>
      <h1 className="text-xl font-bold text-slate-900">
        CASVE Decision Matrix (Compare &amp; Save)
      </h1>
      <p className="text-sm text-slate-600">
        Side-by-side comparison of saved options across Fit Score, Difficulty, Cost/Time Barriers,
        and Backup/Pivot Paths via <code>GET /api/v1/options/compare</code>.
      </p>
    </Card>
  );
}
