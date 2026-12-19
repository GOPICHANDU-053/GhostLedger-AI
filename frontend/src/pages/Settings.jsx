import { useState } from "react";
import {
  Settings as SettingsIcon,
  Brain,
  Shield,
  Server,
  Bell,
  Save,
  Info
} from "lucide-react";

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [provider, setProvider] = useState("Groq");
  const [model, setModel] = useState("openai/gpt-oss-120b");

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage GhostLedger AI workspace preferences.</p>
        </div>
        <SettingsIcon size={30} />
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Brain size={22} />
          <h2>AI Memory Configuration</h2>
        </div>

        <div className="settings-row">
          <div>
            <h3>Memory Operations</h3>
            <p>Enable the planned retain, recall and reflect workflow.</p>
          </div>
          <input
            type="checkbox"
            checked={memoryEnabled}
            onChange={(e) => setMemoryEnabled(e.target.checked)}
          />
        </div>

        <div className="settings-row">
          <div>
            <h3>Memory Provider</h3>
            <p>Planned long-term memory integration.</p>
          </div>
          <span className="settings-status">Hindsight – Pending</span>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Server size={22} />
          <h2>AI Model Configuration</h2>
        </div>

        <label>LLM Provider</label>
        <select value={provider} onChange={(e) => setProvider(e.target.value)}>
          <option>Groq</option>
          <option>OpenAI</option>
          <option>Other</option>
        </select>

        <label>Model</label>
        <select value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="openai/gpt-oss-120b">openai/gpt-oss-120b</option>
          <option value="qwen/qwen3-32b">qwen/qwen3-32b</option>
        </select>

        <p className="settings-hint">
          These are local UI preferences only. Live model calls require backend configuration.
        </p>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Bell size={22} />
          <h2>Notifications</h2>
        </div>

        <div className="settings-row">
          <div>
            <h3>Workspace Notifications</h3>
            <p>Enable notification preference for this session.</p>
          </div>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-title">
          <Shield size={22} />
          <h2>Security & Privacy</h2>
        </div>
        <div className="settings-row">
          <div>
            <h3>API Key Protection</h3>
            <p>Store API keys on the backend. Never expose secrets in frontend code.</p>
          </div>
          <span className="settings-status">Recommended</span>
        </div>
      </div>

      <div className="settings-note">
        <Info size={18} />
        <p>Settings are currently temporary UI preferences. Persistent configuration will be added through backend integration.</p>
      </div>
    </div>
  );
}
