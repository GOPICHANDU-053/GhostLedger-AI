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
  appMode = "live",
  refreshKey = 0
}) {
  const [transactions, setTransactions] = useState([]);
  const [hindsightStatus, setHindsightStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (appMode === "demo") {
        setTransactions([]);
        setHindsightStatus("Demo Mode");
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`${apiBaseUrl}/transactions`);
        if (!response.ok) {
          throw new Error("Could not connect to the backend.");
        }

        const data = await response.json();
        if (!active) return;
        setTransactions(data.transactions || []);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (active) setLoading(false);
      }

      try {
        const memoryResponse = await fetch(
          `${apiBaseUrl}/memory/recall?query=GhostLedger`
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
    };
  }, [apiBaseUrl, appMode, refreshKey]);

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
    hindsightStatus === "Connected"
      ? "connected"
      : hindsightStatus === "Demo Mode"
      ? "demo"
      : "offline";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            GhostLedger AI digital evidence and transaction audit overview.
          </p>
        </div>
        <StatusBadge label="System Overview" icon={Activity} showDot={false} />
      </div>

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
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <Brain size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Hindsight Learning Intelligence</span>
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              How GhostLedger AI learns from previous transactions
            </p>
          </div>
          <StatusBadge label={`Hindsight: ${hindsightStatus}`} tone={hindsightTone} />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {learningSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-8 w-8 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
                    <Icon size={16} strokeWidth={1.75} />
                  </div>
                  <span className="font-mono text-xs font-medium text-[#71717A]">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[#09090B]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs text-[#71717A]">{step.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-[#E4E4E7] pt-3 text-xs text-[#71717A]">
          <Network size={14} strokeWidth={1.75} />
          <span>Hindsight service status: {hindsightStatus}</span>
        </div>
      </section>

      {/* Memory Intelligence */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <History size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Memory Intelligence</span>
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Previous transaction knowledge and learning overview
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 p-3.5">
            <span className="block text-xs text-[#71717A]">Memory Retention</span>
            <strong className="mt-1 block text-xs font-semibold text-[#09090B]">
              Available through transaction API
            </strong>
          </div>
          <div className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 p-3.5">
            <span className="block text-xs text-[#71717A]">Memory Recall</span>
            <strong className="mt-1 block text-xs font-semibold text-[#09090B]">
              {hindsightStatus}
            </strong>
          </div>
          <div className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 p-3.5">
            <span className="block text-xs text-[#71717A]">Memory Reflection</span>
            <strong className="mt-1 block text-xs font-semibold text-[#09090B]">
              Future enhancement
            </strong>
          </div>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <Clock size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Recent Transactions</span>
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Latest records retrieved from the backend database
            </p>
          </div>
        </div>

        {loading && <SkeletonList rows={3} />}

        {!loading && error && (
          <p className="text-sm text-[#DC2626]">{error}</p>
        )}

        {!loading && !error && transactions.length === 0 && (
          <p className="text-sm text-[#71717A]">
            No transactions found in the database.
          </p>
        )}

        {!loading && !error && transactions.length > 0 && (
          <div className="divide-y divide-[#E4E4E7]">
            {transactions.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]">
                  <Database size={15} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-xs font-semibold text-[#09090B]">
                    {item.transaction_id}
                  </div>
                  <p className="mt-0.5 text-xs text-[#71717A] tabular-nums">
                    {item.merchant} · {item.payment_method} ·{" "}
                    <span className="font-mono text-[#3F3F46]">
                      {item.currency} {Number(item.amount).toLocaleString("en-IN")}
                    </span>
                  </p>
                </div>
                <ArrowRight size={15} strokeWidth={1.75} className="text-[#71717A]" />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
