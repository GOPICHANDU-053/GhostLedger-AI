import {
  Brain,
  Database,
  RefreshCw,
  Search,
  TrendingUp,
  Lightbulb,
  Network
} from "lucide-react";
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Memory Insights
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Understand how GhostLedger AI uses past incident context.
          </p>
        </div>
        <StatusBadge label="Architecture" icon={Brain} showDot={false} />
      </div>

      <section className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-white p-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]">
          <Network size={18} strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[#09090B]">
            Hindsight Learning Architecture
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#71717A]">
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
              className="rounded-lg border border-[#E4E4E7] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div className="grid h-8 w-8 place-items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
                <StatusBadge label={stage.status} tone="neutral" showDot={false} />
              </div>
              <h2 className="mt-3 text-sm font-semibold text-[#09090B]">
                {stage.title}
              </h2>
              <p className="mt-1 text-xs text-[#71717A]">{stage.description}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp size={18} strokeWidth={1.75} className="text-[#71717A]" />
          <h2 className="text-base font-semibold text-[#09090B]">
            Learning Cycle
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/50 p-4">
            <span className="font-mono text-xs font-medium text-[#71717A]">01</span>
            <h3 className="mt-1 text-sm font-semibold text-[#09090B]">
              Past Incident
            </h3>
            <p className="mt-1 text-xs text-[#71717A]">
              Previous security event is recorded.
            </p>
          </div>

          <div className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/50 p-4">
            <span className="font-mono text-xs font-medium text-[#71717A]">02</span>
            <h3 className="mt-1 text-sm font-semibold text-[#09090B]">
              Memory Retrieval
            </h3>
            <p className="mt-1 text-xs text-[#71717A]">
              Relevant context is retrieved for a new event.
            </p>
          </div>

          <div className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/50 p-4">
            <span className="font-mono text-xs font-medium text-[#71717A]">03</span>
            <h3 className="mt-1 text-sm font-semibold text-[#09090B]">
              Improved Analysis
            </h3>
            <p className="mt-1 text-xs text-[#71717A]">
              Past context helps inform the next response.
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#71717A]">
        <Lightbulb size={15} strokeWidth={1.75} className="shrink-0" />
        <p>
          Integration status: Architecture preview only. Live Hindsight memory,
          retrieval, and reflection require backend integration.
        </p>
      </div>
    </div>
  );
}
