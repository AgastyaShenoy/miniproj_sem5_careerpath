import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function AssessPage() {
  return (
    <Card className="space-y-2">
      <Badge tone="indigo">Teammate 1 Slot — feat/assessment-profile</Badge>
      <h1 className="text-xl font-bold text-slate-900">
        3-Signal Assessment Wizard (SCCT)
      </h1>
      <p className="text-sm text-slate-600">
        Stage-aware assessment capturing Interest, Self-Efficacy (Confidence), Core Values,
        2 reflection prompts, and practical constraints via{" "}
        <code>GET /api/v1/assessment/questions</code> &amp;{" "}
        <code>POST /api/v1/assessment/submit</code>.
      </p>
    </Card>
  );
}
