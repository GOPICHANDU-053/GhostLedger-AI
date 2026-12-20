import { useState } from "react";
import { ShieldCheck, FileSearch, CheckCircle, AlertTriangle } from "lucide-react";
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Integrity Check
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Verify digital evidence using SHA-256 hash comparison.
          </p>
        </div>
        <StatusBadge label="SHA-256 Verifier" icon={ShieldCheck} showDot={false} />
      </div>

      <section className="space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]">
            <FileSearch size={17} strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#09090B]">
              Evidence Verification
            </h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Select evidence and compare its hash with the trusted original hash.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="integrity-file-input"
            className="mb-1.5 block text-xs font-semibold text-[#09090B]"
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
            className="block w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 text-xs text-[#09090B] file:mr-3 file:rounded file:border file:border-[#E4E4E7] file:bg-white file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-[#09090B]"
          />
          {file && (
            <p className="mt-1.5 font-mono text-xs text-[#71717A]">
              Selected: {file.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="expected-hash-input"
            className="mb-1.5 block text-xs font-semibold text-[#09090B]"
          >
            Expected SHA-256 Hash
          </label>
          <textarea
            id="expected-hash-input"
            rows={3}
            placeholder="Paste the original SHA-256 hash here..."
            value={expectedHash}
            onChange={(e) => setExpectedHash(e.target.value)}
            className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 font-mono text-xs text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={verifyFile}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify Evidence"}
        </button>

        {actualHash && (
          <div className="space-y-1.5 pt-2">
            <h3 className="text-xs font-semibold text-[#09090B]">
              Calculated SHA-256 Hash
            </h3>
            <code className="block break-all rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-2 font-mono text-xs text-[#09090B]">
              {actualHash}
            </code>
          </div>
        )}

        {status === "MATCH" && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2.5 text-xs font-semibold text-[#065F46]"
          >
            <CheckCircle size={16} strokeWidth={1.75} />
            <span>HASH MATCH — File contents match the expected hash.</span>
          </div>
        )}

        {status === "MISMATCH" && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs font-semibold text-[#991B1B]"
          >
            <AlertTriangle size={16} strokeWidth={1.75} />
            <span>HASH MISMATCH — File contents differ from the expected hash.</span>
          </div>
        )}

        {status && status !== "MATCH" && status !== "MISMATCH" && (
          <p className="text-xs text-[#DC2626]" role="status">
            {status}
          </p>
        )}
      </section>
    </div>
  );
}
