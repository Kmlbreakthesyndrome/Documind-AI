"use client";

import { useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";

type UploadBoxProps = {
  onUploaded: (message: string) => void;
};

/**
 * Upload panel for ingesting PDFs into the vector database.
 */
export function UploadBox({ onUploaded }: UploadBoxProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

  async function handleUpload(file: File | null) {
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("namespace", "default");

      const response = await fetch(`${apiBaseUrl}/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Upload failed.");
      }

      onUploaded(`${data.message} (${data.chunks} chunks indexed)`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="animate-fadeIn rounded-2xl border border-border bg-panel/90 p-4 shadow-lg backdrop-blur">
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-600 p-4 transition hover:border-accent/70">
        {isUploading ? <Loader2 className="h-5 w-5 animate-spin text-accent" /> : <UploadCloud className="h-5 w-5 text-accent" />}
        <div>
          <p className="text-sm font-medium text-slate-200">Upload a PDF to build knowledge context</p>
          <p className="text-xs text-muted">Max quality retrieval starts with clean source docs</p>
        </div>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={isUploading}
          onChange={(e) => void handleUpload(e.target.files?.[0] ?? null)}
        />
      </label>
      {error ? <p className="mt-2 text-xs text-rose-300">{error}</p> : null}
    </div>
  );
}
