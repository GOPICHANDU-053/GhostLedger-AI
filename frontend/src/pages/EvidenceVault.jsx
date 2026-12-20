import { useState } from "react";
import { Upload, FileCheck, ShieldCheck, FileText, Trash2 } from "lucide-react";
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Evidence Vault
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Register digital evidence and generate integrity fingerprints.
          </p>
        </div>
        <StatusBadge label="Local Demo" tone="demo" icon={ShieldCheck} showDot={false} />
      </div>

      <section className="flex flex-col items-center rounded-lg border border-[#E4E4E7] bg-white p-8 text-center">
        <div className="grid h-10 w-10 place-items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] text-[#09090B]">
          <Upload size={18} strokeWidth={1.75} />
        </div>
        <h2 className="mt-3 text-base font-semibold text-[#09090B]">
          Upload Digital Evidence
        </h2>
        <p className="mt-1 text-xs text-[#71717A]">
          Select files to calculate their SHA-256 fingerprints locally.
        </p>

        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A]">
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
          <p className="mt-3 text-xs font-medium text-[#065F46]" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <FileCheck size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Evidence Registry</span>
            </h2>
            <p className="mt-1 font-mono text-xs text-[#71717A] tabular-nums">
              {files.length} file(s) processed in this session
            </p>
          </div>
        </div>

        {files.length === 0 ? (
          <p className="text-xs text-[#71717A]">
            No evidence registered. Upload a file to get started.
          </p>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/40 p-4"
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
                  <FileText size={16} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#09090B]">
                    {file.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-[#71717A] tabular-nums">
                    {(file.size / 1024).toFixed(2)} KB · {file.type}
                  </p>
                  <code className="mt-2 block break-all rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 font-mono text-[11px] text-[#09090B]">
                    {file.hash}
                  </code>
                  <span className="mt-1.5 block font-mono text-[11px] text-[#71717A]">
                    {file.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(file.id)}
                  aria-label="Remove file record"
                  className="rounded-md border border-[#E4E4E7] bg-white p-1.5 text-[#71717A] transition-colors hover:border-[#FECACA] hover:text-[#DC2626]"
                >
                  <Trash2 size={15} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#71717A]">
        Demo limitation: Files are processed in your browser. Only metadata and
        hashes are displayed; files are not uploaded to a server.
      </p>
    </div>
  );
}
