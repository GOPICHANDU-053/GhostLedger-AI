import { useState } from "react";
import { History, ShieldCheck, FileCheck, Search } from "lucide-react";
import MetricCard from "../components/MetricCard";
import StatusBadge from "../components/StatusBadge";

const initialEvents = [
  {
    id: 1,
    action: "Evidence Vault Created",
    detail: "Evidence management module initialized",
    type: "System",
    status: "Completed",
    time: new Date().toLocaleString()
  },
  {
    id: 2,
    action: "Integrity Check Module Created",
    detail: "SHA-256 verification module initialized",
    type: "Security",
    status: "Completed",
    time: new Date().toLocaleString()
  }
];

export default function AuditTrail() {
  const [events] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.action.toLowerCase().includes(search.toLowerCase()) ||
      event.detail.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || event.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Audit Trail
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Review recorded activities within the GhostLedger workspace.
          </p>
        </div>
        <StatusBadge label="Session Log" icon={History} showDot={false} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          title="Session Events"
          value={events.length.toLocaleString("en-IN")}
          detail="Recorded in current workspace session"
          icon={History}
        />
        <MetricCard
          title="Activity Source"
          value="Local"
          detail="Browser-side audit telemetry"
          icon={ShieldCheck}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex flex-1 items-center">
          <Search
            size={15}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 text-[#71717A]"
          />
          <input
            placeholder="Search activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search activities"
            className="w-full rounded-md border border-[#E4E4E7] bg-white py-2 pr-3 pl-9 text-xs text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:outline-none"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter activities"
          className="rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-[#09090B] focus:border-[#18181B] focus:outline-none sm:w-44"
        >
          <option value="All">All Activities</option>
          <option value="System">System</option>
          <option value="Security">Security</option>
        </select>
      </div>

      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-[#09090B]">
          Activity History
        </h2>

        {filteredEvents.length === 0 ? (
          <p className="text-xs text-[#71717A]">No matching activities found.</p>
        ) : (
          <div className="space-y-3">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/40 p-4"
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
                  {event.type === "Security" ? (
                    <ShieldCheck size={16} strokeWidth={1.75} />
                  ) : (
                    <FileCheck size={16} strokeWidth={1.75} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#09090B]">
                    {event.action}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#3F3F46]">{event.detail}</p>
                  <span className="mt-1.5 block font-mono text-[11px] text-[#71717A]">
                    {event.time}
                  </span>
                </div>

                <StatusBadge label={event.status} tone="connected" />
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#71717A]">
        Demo only: these are sample session events, not a permanent or
        tamper-proof audit log. Backend audit storage is pending.
      </p>
    </div>
  );
}
