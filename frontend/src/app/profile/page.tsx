import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function ProfilePage() {
  return (
    <Card className="space-y-2">
      <Badge tone="indigo">Teammate 1 Slot — feat/assessment-profile</Badge>
      <h1 className="text-xl font-bold text-slate-900">
        Interest &amp; Study Profile
      </h1>
      <p className="text-sm text-slate-600">
        Displays the student&apos;s SCCT profile summary, reflection notes, and constraint settings
        from <code>GET /api/v1/assessment/profile</code>.
      </p>
    </Card>
  );
}
