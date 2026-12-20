import {
  Brain,
  Database,
  RefreshCw,
  Search,
  TrendingUp,
  Lightbulb,
  Network
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";

const learningStages = [
  {
    title: "Retain",
    description: "Store important incident information for future reference.",
    icon: Database,
    status: "Designed"
  },
  {
    title: "Recall",
    description: "Retrieve relevant information when a new incident appears.",
    icon: Search,
    status: "Designed"
  },
  {
    title: "Reflect",
    description: "Identify patterns and improve future responses using past context.",
    icon: RefreshCw,
    status: "Designed"
  }
];

export default function MemoryInsights() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Memory Insights"
        description="Understand how GhostLedger AI uses past incident context."
        badge={
          <StatusBadge label="Architecture" icon={Brain} showDot={false} />
        }
      />

      <section className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-blue-50/45 via-white to-white p-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-100 bg-blue-50/80 text-blue-700">
          <Network size={18} strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="font-serif text-lg font-semibold text-slate-950">
            Hindsight Learning Architecture
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            GhostLedger is designed to retain, recall, and reflect on previous
            security incidents to support better future analysis.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {learningStages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.title}
              className="rounded-xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/50 p-5 transition-colors hover:border-blue-200/80"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-700">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
                <StatusBadge label={stage.status} tone="neutral" showDot={false} />
              </div>
              <h2 className="mt-3 font-serif text-lg font-semibold text-slate-950">
                {stage.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {stage.description}
              </p>
            </div>
          );
        })}
      </div>

      <SectionCard title="Learning Cycle" icon={TrendingUp}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="font-mono text-xs font-medium text-slate-400">01</span>
            <h3 className="mt-1 text-sm font-semibold text-slate-900">
              Past Incident
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Previous security event is recorded.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="font-mono text-xs font-medium text-slate-400">02</span>
            <h3 className="mt-1 text-sm font-semibold text-slate-900">
              Memory Retrieval
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Relevant context is retrieved for a new event.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="font-mono text-xs font-medium text-slate-400">03</span>
            <h3 className="mt-1 text-sm font-semibold text-slate-900">
              Improved Analysis
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Past context helps inform the next response.
            </p>
          </div>
        </div>
      </SectionCard>

      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs text-slate-500 shadow-2xs">
        <Lightbulb size={15} strokeWidth={1.75} className="shrink-0 text-blue-600" />
        <p>
          Integration status: Architecture preview only. Live Hindsight memory,
          retrieval, and reflection require backend integration.
        </p>
      </div>
    </div>
  );
}
