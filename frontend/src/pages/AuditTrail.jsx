import { useState, useEffect } from "react";
import { History, Database, Search, AlertCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";
import { SkeletonList } from "../components/SkeletonLoader";

export default function AuditTrail({ apiBaseUrl = "/api", refreshKey = 0 }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadAuditRecords() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${apiBaseUrl}/transactions`, {
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error(`Backend returned HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!active) return;
        setTransactions(data.transactions || []);
      } catch (err) {
        if (!active || err.name === "AbortError") return;
        setError(err.message || "Failed to load audit records.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAuditRecords();
    return () => {
      active = false;
      controller.abort();
    };
  }, [apiBaseUrl, refreshKey]);

  const filteredEvents = transactions.filter((item) => {
    const query = search.toLowerCase();
    const matchesSearch =
      item.transaction_id?.toLowerCase().includes(query) ||
      item.merchant?.toLowerCase().includes(query) ||
      item.payment_method?.toLowerCase().includes(query);

    const matchesFilter =
      filter === "All" ||
      item.payment_method?.toLowerCase() === filter.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  const paymentMethods = Array.from(
    new Set(transactions.map((t) => t.payment_method).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Trail"
        description="Live transaction audit log retrieved from the backend database."
        badge={
          <StatusBadge label="Live Database" tone="live" icon={History} showDot={true} />
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          title="Recorded Transactions"
          value={transactions.length.toLocaleString("en-IN")}
          detail="Stored in SQLite audit ledger"
          icon={History}
          loading={loading}
        />
        <MetricCard
          title="Audit Source"
          value="FastAPI + SQLite"
          detail="Live backend transaction records"
          icon={Database}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex flex-1 items-center">
          <Search
            size={15}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3.5 text-slate-400"
          />
          <input
            placeholder="Search by transaction ID, merchant, or method..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search audit records"
            className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-blue-300 focus:ring-2 focus:ring-blue-100 focus:outline-none"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter by payment method"
          className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-xs text-slate-900 shadow-2xs focus:border-blue-300 focus:ring-2 focus:ring-blue-100 focus:outline-none sm:w-44"
        >
          <option value="All">All Methods</option>
          {paymentMethods.map((method) => (
            <option key={method} value={method}>
              {method.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <SectionCard title="Transaction Audit History" icon={History}>
        {loading ? (
          <SkeletonList rows={3} />
        ) : error ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs font-medium text-rose-800">
            <AlertCircle size={15} strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        ) : filteredEvents.length === 0 ? (
          <p className="text-xs text-slate-500">
            No matching transaction records found in the database.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50/60 to-white p-4 shadow-2xs"
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-700">
                  <Database size={15} strokeWidth={1.75} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-mono text-sm font-semibold text-slate-900">
                    {item.transaction_id}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                    Merchant: {item.merchant} · Method: {item.payment_method} ·{" "}
                    <span className="font-mono font-medium text-slate-900">
                      {item.currency} {Number(item.amount).toLocaleString("en-IN")}
                    </span>
                  </p>
                </div>

                <StatusBadge label="Recorded" tone="connected" />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
