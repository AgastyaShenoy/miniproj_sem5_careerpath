import Link from "next/link";
import { ArrowRight, Compass, GitBranch, Layers, Sliders } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const STAGES = [
  {
    title: "Class 10 Stream Selection",
    desc: "Compare Science, Commerce, Humanities & Vocational paths without marks-only bias.",
    href: "/dashboard?stage=class_10",
  },
  {
    title: "Class 11–12 & Entrances",
    desc: "Align stream choices with degree paths, entrance exams, and backup options.",
    href: "/explore",
  },
  {
    title: "College & Graduate",
    desc: "Diagnose skill gaps and follow a scaffolded DAG roadmap with confidence check-ins.",
    href: "/dashboard?stage=college",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Badge tone="indigo">SCCT + CASVE + Explainable AI</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          One-Stop Personalized Career & Education Advisor
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Built on vocational psychology research—evaluating your{" "}
          <strong>interests</strong>, <strong>self-efficacy (confidence)</strong>,
          and <strong>personal values</strong> with transparent What-If explanations
          and low-risk micro-experiments.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Open XAI Advisor <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/assess"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Take 3-Signal Assessment
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {STAGES.map((stage) => (
          <Link key={stage.title} href={stage.href} className="group">
            <Card className="h-full transition-colors group-hover:border-brand-500">
              <h2 className="font-semibold text-slate-900 group-hover:text-brand-600">
                {stage.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600">{stage.desc}</p>
            </Card>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <Sliders className="h-5 w-5 text-brand-600" />
          <h3 className="mt-2 font-medium">Interactive XAI</h3>
          <p className="mt-1 text-xs text-slate-600">
            Adjust Interest, Confidence, and Values sliders to see why paths rank where they do.
          </p>
        </Card>
        <Card>
          <Compass className="h-5 w-5 text-brand-600" />
          <h3 className="mt-2 font-medium">30-Min Micro-Experiments</h3>
          <p className="mt-1 text-xs text-slate-600">
            Try a real starter task before committing to a stream or career.
          </p>
        </Card>
        <Card>
          <Layers className="h-5 w-5 text-brand-600" />
          <h3 className="mt-2 font-medium">CASVE Decision Matrix</h3>
          <p className="mt-1 text-xs text-slate-600">
            Compare fit, cost/time barriers, and backup pivot paths side by side.
          </p>
        </Card>
        <Card>
          <GitBranch className="h-5 w-5 text-brand-600" />
          <h3 className="mt-2 font-medium">Scaffolded DAG Roadmap</h3>
          <p className="mt-1 text-xs text-slate-600">
            Track milestones and confidence check-ins with gentle bridge resources.
          </p>
        </Card>
      </section>
    </div>
  );
}
