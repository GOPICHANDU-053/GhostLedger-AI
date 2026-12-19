import { useState } from "react";
import {
  History,
  ShieldCheck,
  FileCheck,
  Upload,
  Search,
  Filter
} from "lucide-react";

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

    const matchesFilter =
      filter === "All" || event.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Audit Trail</h1>
          <p>Review recorded activities within the GhostLedger workspace.</p>
        </div>
        <History size={30} />
      </div>

      <div className="audit-summary">
        <div>
          <History size={22} />
          <h2>{events.length}</h2>
          <p>Session Events</p>
        </div>
        <div>
          <ShieldCheck size={22} />
          <h2>Local</h2>
          <p>Activity Source</p>
        </div>
      </div>

      <div className="audit-toolbar">
        <div className="audit-search">
          <Search size={17} />
          <input
            placeholder="Search activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Activities</option>
          <option value="System">System</option>
          <option value="Security">Security</option>
        </select>
      </div>

      <div className="audit-list">
        <h2>Activity History</h2>

        {filteredEvents.length === 0 ? (
          <p className="audit-empty">No matching activities found.</p>
        ) : (
          filteredEvents.map((event) => (
            <div className="audit-event" key={event.id}>
              <div className="audit-icon">
                {event.type === "Security" ? (
                  <ShieldCheck size={20} />
                ) : (
                  <FileCheck size={20} />
                )}
              </div>

              <div className="audit-event-info">
                <h3>{event.action}</h3>
                <p>{event.detail}</p>
                <span>{event.time}</span>
              </div>

              <div className="audit-event-status">
                {event.status}
              </div>
            </div>
          ))
        )}
      </div>

      <p className="audit-disclaimer">
        Demo only: these are sample session events, not a permanent or
        tamper-proof audit log. Backend audit storage is pending.
      </p>
    </div>
  );
}
