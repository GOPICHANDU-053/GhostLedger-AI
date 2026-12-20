import { useState } from "react";
import { ShieldCheck, FileSearch, CheckCircle, AlertTriangle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";

export default function IntegrityCheck() {
  const [file, setFile] = useState(null);
  const [expectedHash, setExpectedHash] = useState("");
  const [actualHash, setActualHash] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const verifyFile = async () => {
    if (!file || !expectedHash.trim()) {
      setStatus("Please select a file and enter the expected SHA-256 hash.");
      return;
    }

    setLoading(true);
    setStatus("");

    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);

      const hash = Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");

      setActualHash(hash);

      if (hash.toLowerCase() === expectedHash.trim().toLowerCase()) {
        setStatus("MATCH");
      } else {
        setStatus("MISMATCH");
      }
    } catch {
      setStatus("Verification failed. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrity Check"
        description="Verify digital evidence using SHA-256 hash comparison."
        badge={
          <StatusBadge label="SHA-256 Verifier" icon={ShieldCheck} showDot={false} />
        }
      />

      <SectionCard
        title="Evidence Verification"
        subtitle="Select evidence and compare its hash with the trusted original hash."
        icon={FileSearch}
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="integrity-file-input"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              Select Evidence File
            </label>
            <input
              id="integrity-file-input"
              type="file"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setActualHash("");
                setStatus("");
              }}
              className="block w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-800"
            />
            {file && (
              <p className="mt-1.5 font-mono text-xs text-slate-500">
                Selected: {file.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expected-hash-input"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              Expected SHA-256 Hash
            </label>
            <textarea
              id="expected-hash-input"
              rows={3}
              placeholder="Paste the original SHA-256 hash here..."
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={verifyFile}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Evidence"}
          </button>

          {actualHash && (
            <div className="space-y-1.5 pt-2">
              <h3 className="text-xs font-semibold text-slate-800">
                Calculated SHA-256 Hash
              </h3>
              <code className="block break-all rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-900">
                {actualHash}
              </code>
            </div>
          )}

          {status === "MATCH" && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
            >
              <CheckCircle size={16} strokeWidth={1.75} />
              <span>HASH MATCH — File contents match the expected hash.</span>
            </div>
          )}

          {status === "MISMATCH" && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
            >
              <AlertTriangle size={16} strokeWidth={1.75} />
              <span>HASH MISMATCH — File contents differ from the expected hash.</span>
            </div>
          )}

          {status && status !== "MATCH" && status !== "MISMATCH" && (
            <p className="text-xs font-medium text-rose-600" role="status">
              {status}
            </p>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
