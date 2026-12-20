import { useEffect, useState } from "react";
import {
  Database,
  Activity,
  Brain,
  Clock,
  Search,
  Lightbulb,
  ArrowRight,
  History,
  Network,
  IndianRupee,
  Store,
  Smartphone
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { SkeletonList } from "../components/SkeletonLoader";

const learningSteps = [
  {
    number: "01",
    title: "Retain",
    description: "Store important transaction context and evidence information.",
    icon: Database
  },
  {
    number: "02",
    title: "Recall",
    description: "Retrieve relevant context from previously stored memories.",
    icon: Search
  },
  {
    number: "03",
    title: "Reflect",
    description: "Identify lessons and relationships across past incidents.",
    icon: Lightbulb
  }
];

export default function Dashboard({
  apiBaseUrl = "/api",
  refreshKey = 0
}) {
  const [transactions, setTransactions] = useState([]);
  const [hindsightStatus, setHindsightStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      try {
        const response = await fetch(`${apiBaseUrl}/transactions`, {
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error("Could not connect to the backend.");
        }

        const data = await response.json();
        if (!active) return;
        setTransactions(data.transactions || []);
        setError("");
      } catch (err) {
        if (!active || err.name === "AbortError") return;
        setError(err.message);
      } finally {
        if (active) setLoading(false);
      }

      try {
        const memoryResponse = await fetch(
          `${apiBaseUrl}/memory/recall?query=GhostLedger`,
          { signal: controller.signal }
        );
        if (!active) return;
        setHindsightStatus(memoryResponse.ok ? "Connected" : "Offline");
      } catch {
        if (!active) return;
        setHindsightStatus("Offline");
      }
    }

    loadDashboard();
    return () => {
      active = false;
      controller.abort();
    };
  }, [apiBaseUrl, refreshKey]);

  const totalAmount = transactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const uniqueMerchants = new Set(
    transactions.map((item) => item.merchant)
  ).size;

  const upiTransactions = transactions.filter(
    (item) => item.payment_method?.toLowerCase() === "upi"
  ).length;

  const stats = [
    {
      title: "Total Transactions",
      value: transactions.length.toLocaleString("en-IN"),
      detail: "Records stored in database",
      icon: Database
    },
    {
      title: "Total Transaction Amount",
      value: `₹${totalAmount.toLocaleString("en-IN")}`,
      detail: "Combined transaction value",
      icon: IndianRupee
    },
    {
      title: "Unique Merchants",
      value: uniqueMerchants.toLocaleString("en-IN"),
      detail: "Merchants in transaction records",
      icon: Store
    },
    {
      title: "UPI Transactions",
      value: upiTransactions.toLocaleString("en-IN"),
      detail: "Transactions using UPI",
      icon: Smartphone
    }
  ];

  const hindsightTone =
    hindsightStatus === "Connected" ? "connected" : "offline";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="GhostLedger AI digital evidence and transaction audit overview."
        badge={<StatusBadge label="System Overview" icon={Activity} showDot={false} />}
      />

      {/* Live Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <MetricCard
            key={item.title}
            title={item.title}
            value={item.value}
            detail={item.detail}
            icon={item.icon}
            loading={loading}
          />
        ))}
      </div>

      {/* Hindsight Intelligence */}
      <SectionCard
        title="Hindsight Learning Intelligence"
        subtitle="How GhostLedger AI learns from previous transactions"
        icon={Brain}
        headerRight={
          <StatusBadge label={`Hindsight: ${hindsightStatus}`} tone={hindsightTone} />
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {learningSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50/70 to-white p-4 shadow-2xs transition-colors hover:border-blue-200/80"
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-8 w-8 place-items-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-700">
                    <Icon size={15} strokeWidth={1.75} />
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-400">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <Network size={14} strokeWidth={1.75} className="text-blue-600" />
          <span>Hindsight service status: {hindsightStatus}</span>
        </div>
      </SectionCard>

      {/* Memory Intelligence */}
      <SectionCard
        title="Memory Intelligence"
        subtitle="Previous transaction knowledge and learning overview"
        icon={History}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="block text-xs text-slate-500">Memory Retention</span>
            <strong className="mt-1 block text-xs font-semibold text-slate-900">
              Available through transaction API
            </strong>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="block text-xs text-slate-500">Memory Recall</span>
            <strong className="mt-1 block text-xs font-semibold text-slate-900">
              {hindsightStatus}
            </strong>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
            <span className="block text-xs text-slate-500">Memory Reflection</span>
            <strong className="mt-1 block text-xs font-semibold text-slate-900">
              Cross-incident analysis
            </strong>
          </div>
        </div>
      </SectionCard>

      {/* Recent Transactions */}
      <SectionCard
        title="Recent Transactions"
        subtitle="Latest records retrieved from the backend database"
        icon={Clock}
      >
        {loading && <SkeletonList rows={3} />}

        {!loading && error && (
          <p className="text-sm text-rose-600">{error}</p>
        )}

        {!loading && !error && transactions.length === 0 && (
          <p className="text-sm text-slate-500">
            No transactions found in the database.
          </p>
        )}

        {!loading && !error && transactions.length > 0 && (
          <div className="divide-y divide-slate-100">
            {transactions.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-100/80 bg-blue-50/60 text-blue-700">
                  <Database size={15} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-xs font-semibold text-slate-900">
                    {item.transaction_id}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {item.merchant} · {item.payment_method} ·{" "}
                    <span className="font-mono font-medium text-slate-700">
                      {item.currency} {Number(item.amount).toLocaleString("en-IN")}
                    </span>
                  </p>
                </div>
                <ArrowRight size={15} strokeWidth={1.75} className="text-slate-400" />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
