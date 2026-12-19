
import {
  ShieldCheck,
  Database,
  FileCheck,
  Activity,
  Brain,
  Clock,
  RefreshCw,
  Search,
  Lightbulb,
  ArrowRight,
  History,
  Network
} from "lucide-react";

const stats = [
  {
    title: "Total Evidence",
    value: "1,284",
    detail: "Demo evidence records",
    icon: Database
  },
  {
    title: "Verified Records",
    value: "1,192",
    detail: "Demo verification records",
    icon: ShieldCheck
  },
  {
    title: "Memory Records",
    value: "856",
    detail: "Illustrative memory count",
    icon: Brain
  },
  {
    title: "Pending Reviews",
    value: "12",
    detail: "Illustrative review count",
    icon: FileCheck
  }
];

const learningSteps = [
  {
    number: "01",
    title: "Retain",
    description: "Store important incident context and evidence information.",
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

const activities = [
  {
    title: "Evidence record added",
    description: "Example activity · Evidence Vault",
    icon: Database
  },
  {
    title: "Previous incident recalled",
    description: "Example activity · Memory",
    icon: Brain
  },
  {
    title: "Integrity verification requested",
    description: "Example activity · Verification",
    icon: ShieldCheck
  }
];

export default function Dashboard() {
  return (
    <div className="page-content">

      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your GhostLedger AI control center.</p>
        </div>
        <span className="status-badge">
          <Activity size={14} /> System Overview
        </span>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-top">
                <span>{item.title}</span>
                <Icon size={21} />
              </div>
              <h2>{item.value}</h2>
              <p>{item.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Hindsight Intelligence */}
      <div className="dashboard-section">
        <div className="section-title-row">
          <div>
            <h2>Hindsight Learning Intelligence</h2>
            <p className="section-subtitle">
              How GhostLedger AI learns from previous incidents
            </p>
          </div>
          <Brain size={25} />
        </div>

        <div className="learning-grid">
          {learningSteps.map((step) => {
            const Icon = step.icon;

            return (
              <div className="learning-card" key={step.number}>
                <div className="learning-icon">
                  <Icon size={22} />
                </div>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            );
          })}
        </div>

        <p className="integration-note">
          <Network size={15} />
          Hindsight backend integration pending.
        </p>
      </div>

      {/* Memory Intelligence */}
      <div className="dashboard-section">
        <div className="section-title-row">
          <div>
            <h2>Memory Intelligence</h2>
            <p className="section-subtitle">
              Previous incident knowledge and learning overview
            </p>
          </div>
          <History size={23} />
        </div>

        <div className="memory-overview">
          <div className="memory-item">
            <span>Memory Retention</span>
            <strong>Ready for integration</strong>
          </div>
          <div className="memory-item">
            <span>Memory Recall</span>
            <strong>Ready for integration</strong>
          </div>
          <div className="memory-item">
            <span>Memory Reflection</span>
            <strong>Ready for integration</strong>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="dashboard-section">
        <div className="section-title-row">
          <div>
            <h2>Recent Activity</h2>
            <p className="section-subtitle">
              Example events for the dashboard preview
            </p>
          </div>
          <Clock size={22} />
        </div>

        {activities.map((item) => {
          const Icon = item.icon;

          return (
            <div className="activity-row" key={item.title}>
              <div className="learning-icon">
                <Icon size={18} />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <ArrowRight size={17} />
            </div>
          );
        })}
      </div>

      <div className="dashboard-section system-health">
        <div className="section-title-row">
          <div>
            <h2>System Integration Status</h2>
            <p className="section-subtitle">
              Backend connection status
            </p>
          </div>
          <RefreshCw size={22} />
        </div>

        <div className="integration-list">
          <p>Frontend <span>Running</span></p>
          <p>Backend <span>Pending</span></p>
          <p>Hindsight <span>Pending</span></p>
          <p>LLM Provider <span>Pending</span></p>
        </div>
      </div>

      <p className="demo-note">
        Prototype preview — sample values and example activities.
        Live data will appear after backend integration.
      </p>

    </div>
  );
}
