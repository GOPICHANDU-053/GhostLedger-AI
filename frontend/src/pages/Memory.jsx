import { useState } from "react";
import {
  Brain,
  Database,
  Search,
  Lightbulb,
  Clock,
  Plus,
  ShieldCheck
} from "lucide-react";

export default function Memory() {
  const [memories, setMemories] = useState([]);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  function retainMemory(e) {
    e.preventDefault();

    if (!title.trim() || !details.trim()) {
      setMessage("Please enter incident title and details.");
      return;
    }

    const newMemory = {
      id: Date.now(),
      title,
      details,
      date: new Date().toLocaleString()
    };

    setMemories((previous) => [newMemory, ...previous]);
    setTitle("");
    setDetails("");
    setMessage("Memory added to this demo session.");
  }

  const filteredMemories = memories.filter((memory) =>
    `${memory.title} ${memory.details}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Hindsight Memory</h1>
          <p>Manage incident knowledge and memory operations.</p>
        </div>
        <span className="status-badge">
          <Brain size={15} /> Memory Workspace
        </span>
      </div>

      <div className="memory-operation-grid">
        <div className="memory-operation-card">
          <Database size={25} />
          <h3>Retain</h3>
          <p>Store important incident information.</p>
        </div>

        <div className="memory-operation-card">
          <Search size={25} />
          <h3>Recall</h3>
          <p>Find relevant previously stored information.</p>
        </div>

        <div className="memory-operation-card">
          <Lightbulb size={25} />
          <h3>Reflect</h3>
          <p>Identify lessons from previous incidents.</p>
        </div>
      </div>

      <div className="dashboard-section">
        <h2><Plus size={19} /> Retain New Memory</h2>
        <p className="section-subtitle">
          Add an incident to the temporary demo memory.
        </p>

        <form className="memory-form" onSubmit={retainMemory}>
          <label>Incident Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Example: Suspicious login activity"
          />

          <label>Incident Details</label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the incident and important observations..."
            rows={4}
          />

          <button className="primary-button" type="submit">
            <Database size={16} /> Retain Memory
          </button>

          {message && <p className="memory-message">{message}</p>}
        </form>
      </div>

      <div className="dashboard-section">
        <div className="section-title-row">
          <div>
            <h2><Search size={18} /> Recall Memory</h2>
            <p className="section-subtitle">
              Search memories added during this session.
            </p>
          </div>
          <Brain size={23} />
        </div>

        <input
          className="memory-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search incident memories..."
        />

        {filteredMemories.length === 0 ? (
          <p className="empty-memory">
            No matching memories in this demo session.
          </p>
        ) : (
          filteredMemories.map((memory) => (
            <div className="stored-memory" key={memory.id}>
              <div className="learning-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <h3>{memory.title}</h3>
                <p>{memory.details}</p>
                <span><Clock size={12} /> {memory.date}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="dashboard-section">
        <h2><Lightbulb size={19} /> Reflect on Previous Incidents</h2>
        <p>
          Reflection and cross-incident learning will be powered
          by the Hindsight backend after integration.
        </p>
      </div>

      <p className="demo-note">
        Demo mode: memories are temporary and will not persist
        after refreshing the page. Hindsight integration is pending.
      </p>
    </div>
  );
}