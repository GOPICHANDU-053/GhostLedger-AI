import { useState } from 'react'
import {
  LayoutDashboard,
  FolderLock,
  ShieldCheck,
  Activity,
  FileSearch,
  Settings,
  Bell,
  Search,
  Menu,
  Lock,
  ArrowUpRight,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import './App.css'

function App() {
  const [active, setActive] = useState('Dashboard')

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Evidence Vault', icon: FolderLock },
    { name: 'Integrity Check', icon: ShieldCheck },
    { name: 'Audit Trail', icon: Activity },
    { name: 'AI Analysis', icon: FileSearch },
    { name: 'Settings', icon: Settings }
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Lock size={22} /></div>
          <div>
            <h2>GhostLedger</h2>
            <span>AI SECURITY PLATFORM</span>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                className={active === item.name ? 'nav-item active' : 'nav-item'}
                onClick={() => setActive(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-status">
            <span className="status-dot"></span>
            SYSTEM SECURE
          </div>
          <p>GhostLedger AI v1.0</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace / <strong>{active}</strong></div>
          <div className="top-actions">
            <button className="icon-button"><Search size={19} /></button>
            <button className="icon-button"><Bell size={19} /></button>
            <div className="avatar">G</div>
          </div>
        </header>

        <section className="content">
          <div className="welcome">
            <div>
              <p className="eyebrow">SECURITY OVERVIEW</p>
              <h1>{active}</h1>
              <p className="subtitle">
                Monitor, verify and protect your digital evidence.
              </p>
            </div>
            <button className="primary-button">
              <Lock size={16} /> Secure Workspace
            </button>
          </div>

          <div className="system-banner">
            <div className="banner-icon"><ShieldCheck size={25} /></div>
            <div>
              <h3>All systems operational</h3>
              <p>Your workspace security checks are running normally.</p>
            </div>
            <span className="banner-status">PROTECTED</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Evidence</span>
                <FolderLock size={20} />
              </div>
              <h2>1,284</h2>
              <p><ArrowUpRight size={15} /> Demo metric</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Verified Records</span>
                <CheckCircle size={20} />
              </div>
              <h2>1,192</h2>
              <p><ArrowUpRight size={15} /> Demo metric</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Pending Review</span>
                <Clock size={20} />
              </div>
              <h2>72</h2>
              <p>Awaiting verification</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Security Alerts</span>
                <AlertTriangle size={20} />
              </div>
              <h2>03</h2>
              <p>Demo alerts</p>
            </div>
          </div>

          <div className="bottom-grid">
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Evidence</h3>
                  <p>Latest records in your workspace</p>
                </div>
                <button className="text-button">View all →</button>
              </div>

              <div className="table-row table-head">
                <span>RECORD</span>
                <span>DATE</span>
                <span>STATUS</span>
              </div>

              <div className="table-row">
                <span>Evidence_001.pdf</span>
                <span>Dec 19, 2026</span>
                <span className="verified">Verified</span>
              </div>

              <div className="table-row">
                <span>Evidence_002.png</span>
                <span>Dec 18, 2026</span>
                <span className="pending">Pending</span>
              </div>

              <div className="table-row">
                <span>Evidence_003.docx</span>
                <span>Dec 18, 2026</span>
                <span className="verified">Verified</span>
              </div>
            </div>

            <div className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <h3>Security Activity</h3>
                  <p>Recent system events</p>
                </div>
              </div>

              <div className="activity-item">
                <span className="activity-icon green"><CheckCircle size={17} /></span>
                <div><strong>Integrity check completed</strong><p>Demo event · Recently</p></div>
              </div>

              <div className="activity-item">
                <span className="activity-icon blue"><FolderLock size={17} /></span>
                <div><strong>New evidence added</strong><p>Demo event · Earlier</p></div>
              </div>

              <div className="activity-item">
                <span className="activity-icon orange"><AlertTriangle size={17} /></span>
                <div><strong>Review required</strong><p>Demo event · Earlier</p></div>
              </div>
            </div>
          </div>

          <footer>© 2026 GhostLedger AI · Secure Digital Evidence Management</footer>
        </section>
      </main>
    </div>
  )
}

export default App