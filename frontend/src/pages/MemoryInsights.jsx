import {
  Brain,
  Database,
  RefreshCw,
  Search,
  TrendingUp,
  Lightbulb,
  Network
} from "lucide-react";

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
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Memory Insights</h1>
          <p>Understand how GhostLedger AI uses past incident context.</p>
        </div>
        <Brain size={30} />
      </div>

      <div className="insights-banner">
        <Network size={30} />
        <div>
          <h2>Hindsight Learning Architecture</h2>
          <p>
            GhostLedger is designed to retain, recall and reflect on
            previous security incidents to support better future analysis.
          </p>
        </div>
      </div>

      <div className="learning-grid">
        {learningStages.map((stage) => {
          const Icon = stage.icon;

          return (
            <div className="learning-card" key={stage.title}>
              <Icon size={27} />
              <h2>{stage.title}</h2>
              <p>{stage.description}</p>
              <span>{stage.status}</span>
            </div>
          );
        })}
      </div>

      <div className="insight-section">
        <div className="insight-heading">
          <TrendingUp size={22} />
          <h2>Learning Cycle</h2>
        </div>

        <div className="learning-cycle">
          <div>
            <span>01</span>
            <h3>Past Incident</h3>
            <p>Previous security event is recorded.</p>
          </div>

          <div>
            <span>02</span>
            <h3>Memory Retrieval</h3>
            <p>Relevant context is retrieved for a new event.</p>
          </div>

          <div>
            <span>03</span>
            <h3>Improved Analysis</h3>
            <p>Past context helps inform the next response.</p>
          </div>
        </div>
      </div>

      <div className="insight-note">
        <Lightbulb size={20} />
        <p>
          Integration status: Architecture preview only. Live Hindsight
          memory, retrieval and reflection require backend integration.
          No real learning metrics are available yet.
        </p>
      </div>
    </div>
  );
}
