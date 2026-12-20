import { useState } from "react";
import { Upload, FileCheck, ShieldCheck, FileText, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";

export default function EvidenceVault() {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(event) {
    const selectedFiles = Array.from(event.target.files || []);

    if (!selectedFiles.length) return;

    setLoading(true);
    setMessage("");

    try {
      const newFiles = await Promise.all(
        selectedFiles.map(async (file) => {
          const buffer = await file.arrayBuffer();
          const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);

          const hash = Array.from(new Uint8Array(hashBuffer))
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("");

          return {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            type: file.type || "Unknown",
            hash,
            date: new Date().toLocaleString()
          };
        })
      );

      setFiles((previous) => [...newFiles, ...previous]);
      setMessage(`${newFiles.length} file(s) processed and SHA-256 hashes generated.`);
    } catch {
      setMessage("File processing failed. Please try again.");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  function removeFile(id) {
    setFiles((previous) => previous.filter((file) => file.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evidence Vault"
        description="Register digital evidence and generate integrity fingerprints."
        badge={
          <StatusBadge label="Client-Side SHA-256" tone="neutral" icon={ShieldCheck} showDot={false} />
        }
      />

      <section className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-gradient-to-b from-blue-50/35 via-white to-white p-8 text-center">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-blue-100 bg-blue-50/80 text-blue-700">
          <Upload size={19} strokeWidth={1.75} />
        </div>
        <h2 className="mt-3.5 font-serif text-xl font-semibold text-slate-950">
          Upload Digital Evidence
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Select files to calculate their SHA-256 fingerprints locally.
        </p>

        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800">
          <span>{loading ? "Processing..." : "Choose Evidence Files"}</span>
          <input
            type="file"
            multiple
            disabled={loading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        {message && (
          <p className="mt-3 text-xs font-medium text-emerald-700" role="status">
            {message}
          </p>
        )}
      </section>

      <SectionCard
        title="Evidence Registry"
        subtitle={`${files.length} file(s) processed in this session`}
        icon={FileCheck}
      >
        {files.length === 0 ? (
          <p className="text-xs text-slate-500">
            No evidence registered. Upload a file to get started.
          </p>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-gradient-to-b from-slate-50/60 to-white p-4 shadow-2xs"
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-700">
                  <FileText size={15} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {file.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                    {(file.size / 1024).toFixed(2)} KB · {file.type}
                  </p>
                  <code className="mt-2 block break-all rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-[11px] text-slate-800">
                    {file.hash}
                  </code>
                  <span className="mt-1.5 block font-mono text-[11px] text-slate-400">
                    {file.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(file.id)}
                  aria-label="Remove file record"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-rose-200 hover:text-rose-600"
                >
                  <Trash2 size={15} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <p className="rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs text-slate-500 shadow-2xs">
        SHA-256 fingerprints are computed locally in your browser using the Web Crypto API.
      </p>
    </div>
  );
}
