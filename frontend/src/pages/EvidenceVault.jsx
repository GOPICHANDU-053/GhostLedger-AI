import { useState } from "react";
import { Upload, FileCheck, ShieldCheck, FileText, Trash2 } from "lucide-react";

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
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Evidence Vault</h1>
          <p>Register digital evidence and generate integrity fingerprints.</p>
        </div>
        <span className="status-badge">
          <ShieldCheck size={15} /> Local Demo
        </span>
      </div>

      <div className="vault-upload">
        <Upload size={35} />
        <h2>Upload Digital Evidence</h2>
        <p>Select files to calculate their SHA-256 fingerprints.</p>

        <label className="vault-upload-button">
          {loading ? "Processing..." : "Choose Evidence Files"}
          <input
            type="file"
            multiple
            disabled={loading}
            onChange={handleUpload}
          />
        </label>

        {message && <p className="vault-message">{message}</p>}
      </div>

      <div className="dashboard-section">
        <div className="vault-heading">
          <div>
            <h2>Evidence Registry</h2>
            <p>{files.length} file(s) processed in this session</p>
          </div>
          <FileCheck size={22} />
        </div>

        {files.length === 0 ? (
          <p className="empty-memory">
            No evidence registered. Upload a file to get started.
          </p>
        ) : (
          files.map((file) => (
            <div className="vault-file" key={file.id}>
              <FileText size={24} />
              <div className="vault-file-info">
                <h3>{file.name}</h3>
                <p>{(file.size / 1024).toFixed(2)} KB · {file.type}</p>
                <code>{file.hash}</code>
                <span>{file.date}</span>
              </div>
              <button
                className="vault-delete"
                onClick={() => removeFile(file.id)}
                aria-label="Remove file record"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))
        )}
      </div>

      <p className="demo-note">
        Demo limitation: Files are processed in your browser. Only metadata
        and hashes are displayed; files are not uploaded to a secure server
        or permanently stored. Backend integration pending.
      </p>
    </div>
  );
}
