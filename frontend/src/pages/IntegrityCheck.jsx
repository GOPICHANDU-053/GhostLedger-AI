import { useState } from "react";
import { ShieldCheck, FileSearch, CheckCircle, AlertTriangle } from "lucide-react";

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
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Integrity Check</h1>
          <p>Verify digital evidence using SHA-256 hash comparison.</p>
        </div>
        <ShieldCheck size={30} />
      </div>

      <div className="integrity-card">
        <FileSearch size={36} />

        <h2>Evidence Verification</h2>
        <p>Select evidence and compare its hash with the trusted original hash.</p>

        <label className="integrity-label">Select Evidence File</label>
        <input
          type="file"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setActualHash("");
            setStatus("");
          }}
        />

        {file && <p className="integrity-file">Selected: {file.name}</p>}

        <label className="integrity-label">Expected SHA-256 Hash</label>
        <textarea
          rows="4"
          placeholder="Paste the original SHA-256 hash here..."
          value={expectedHash}
          onChange={(e) => setExpectedHash(e.target.value)}
        />

        <button onClick={verifyFile} disabled={loading}>
          {loading ? "Verifying..." : "Verify Evidence"}
        </button>

        {actualHash && (
          <div className="integrity-result">
            <h3>Calculated SHA-256 Hash</h3>
            <code>{actualHash}</code>
          </div>
        )}

        {status === "MATCH" && (
          <div className="integrity-success">
            <CheckCircle size={22} />
            <span>HASH MATCH — File contents match the expected hash.</span>
          </div>
        )}

        {status === "MISMATCH" && (
          <div className="integrity-error">
            <AlertTriangle size={22} />
            <span>HASH MISMATCH — File contents differ from the expected hash.</span>
          </div>
        )}

        {status && status !== "MATCH" && status !== "MISMATCH" && (
          <p className="integrity-message">{status}</p>
        )}
      </div>
    </div>
  );
}
