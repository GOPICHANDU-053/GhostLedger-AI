# Ghost Ledger — Financial Audit & Evidence Trail Platform

> An AI-powered financial audit, anomaly detection, and evidence trail platform built with **FastAPI**, **React**, **Groq LLM**, and **Hindsight Memory**.

---

## 📌 Overview

**Ghost Ledger** helps financial auditors track transactions, retain institutional memory of past incidents, and conduct real-time evidence trail investigations. Instead of executing banking transactions, the platform operates strictly in a **read-only audit scope**—analyzing anomalies, generating structured compliance reports, and recalling historical audit context across sessions.

---

## ✨ Key Features

### 1. Real-Time Audit Chat Interface
- **Streaming AI Responses:** Powered by **Groq LLM** (`OpenAI GPT OSS 1.20B`) over WebSockets for fast, low-latency analytical reasoning.
- **Native Markdown Rendering:** Supports clean formatting (`react-markdown` + `remark-gfm`) for structured audit tables, risk summaries, and highlighted evidence trails.
- **Session Management:** Dedicated **Chat History** section in the sidebar allows auditors to revisit and switch between previous investigation threads seamlessly.
- **Modern Zero-Clutter Layout:** Full-height flex chat layout with a pinned bottom input bar, soft layered shadows, crisp Lucide icons, and unified typography (`Inter` / `Plus Jakarta Sans` + `JetBrains Mono`).

### 2. Hindsight Memory (Persistent Audit Recall)
- **Retain New Memory:** Manually store critical audit observations, vendor flags, or compliance notes directly into long-term system memory.
- **Contextual Recall:** Ask natural-language questions (e.g., *"Recall the duplicate invoice incident"* or *"What happened with Verma Enterprises?"*) and retrieve exact historical records from memory.
- **Idempotent Demo Seeding:** Includes 4 pre-built realistic audit scenarios to demonstrate live recall immediately:
  - `AUD-2026-101` — Duplicate Invoice (Apex Logistics, ₹1,45,000)
  - `AUD-2026-102` — After-Hours Wire Transfer (`ops_mgr_04`, ₹4,80,000)
  - `AUD-2026-103` — Policy Threshold Breach (Petty cash, ₹28,500 without GST receipt)
  - `AUD-2026-104` — Resolved Reconciliation (Verma Enterprises, ₹62,300)

### 3. Evidence Trail & Transaction Analysis
- **Read-Only Audit Safety:** Strictly designed to inspect, flag, and report risks without modifying or executing financial transactions.
- **SQLite Backend Integration:** Reads and processes transaction records stored in the local SQLite database for automated analysis.

### 4. Refined SaaS Dashboard UI/UX
- **Bespoke Status Badges:** Minimal, custom live connection indicators (such as `Hindsight Connected`) with subtle borders and translucent styling.
- **Interactive Sidebar:** Features the custom **Ghost Ledger** logo, smooth hover elevation and glow micro-interactions, and a bottom-pinned **Settings** section.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons, `react-markdown`, `remark-gfm` |
| **Backend** | FastAPI (Python), WebSockets, SQLite |
| **AI / LLM** | Groq API (`OpenAI GPT OSS 1.20B`) |
| **Memory Layer** | Hindsight Memory (Retain & Recall API) |
| **Typography** | Inter / Plus Jakarta Sans (UI) & JetBrains Mono (Audit IDs, Numbers, Code) |

---

## 🏗️ Project Architecture

```text
ghost-ledger/
├── backend/
│   ├── main.py              # FastAPI server, WebSockets, Groq & Hindsight integration
│   ├── requirements.txt     # Python dependencies
│   ├── .env                 # Environment variables (GROQ_API_KEY, etc.)
│   └── database.db          # SQLite database for transactions
├── frontend/
│   ├── src/
│   │   ├── components/      # Sidebar, Chat Interface, Status Badges, Memory Forms
│   │   ├── App.jsx          # Main layout & routing
│   │   └── main.jsx         # Entry point
│   ├── package.json         # Node dependencies
│   └── vite.config.js       # Vite dev server & proxy configuration
└── README.md

```

---

## 🚀 Installation & Setup Guide

### Prerequisites

* **Node.js** (v18 or higher) & `npm`
* **Python** (v3.10 or higher) & `pip`
* A valid **Groq API Key**

---

### Step 1: Clone the Repository

```bash
git clone [https://github.com/](https://github.com/)<your-username>/ghost-ledger.git
cd ghost-ledger

```

### Step 2: Backend Setup (FastAPI + SQLite)

1. Navigate to the backend directory:
```bash
cd backend

```


2. Create and activate a virtual environment:
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

```


3. Install Python dependencies:
```bash
pip install -r requirements.txt

```


4. Create a `.env` file inside `backend/`:
```env
GROQ_API_KEY=your_groq_api_key_here
HINDSIGHT_API_URL=your_hindsight_url_or_local_path

```


5. Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000

```


> Confirm the server is live at `http://localhost:8000`.



### Step 3: Frontend Setup (React + Vite)

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend

```


2. Install required packages:
```bash
npm install
npm install react-markdown remark-gfm lucide-react

```


3. Start the development server:
```bash
npm run dev

```


4. Open the local URL shown in your terminal (typically `http://localhost:5173`).

---

## 📖 How to Use

1. **Check Connection Status:** Look at the status badge in the interface to verify that **Hindsight Connected** is active (green).
2. **Add or Seed Audit Data:**
* Open the **Hindsight Memory** dashboard and use the **Retain New Memory** form to manually store an incident or observation.
* Or trigger the demo seed helper to load the 4 sample audit incidents (`AUD-2026-101` to `AUD-2026-104`).


3. **Run Investigations via Chat:** Ask questions in the pinned bottom chat input, such as:
* *"Recall the duplicate invoice incident."*
* *"What happened at 11:42 PM on Dec 14?"*
* *"Summarize the Verma Enterprises reconciliation."*


4. **Review Chat History:** Switch between past audit threads anytime using the **Chat History** panel in the sidebar.

---

## 🔧 Troubleshooting

* **Proxy Socket Error:** Ensure the FastAPI backend server is actively running on port `8000` before starting the Vite frontend dev server.
* **"I can't assist with your transaction":** This is expected when asking the assistant to *execute* a payment. Ghost Ledger is strictly an **audit and evidence trail** assistant and does not perform live banking operations.

---

## 📄 License

This project is licensed under the MIT License.

```

```