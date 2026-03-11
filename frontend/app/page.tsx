"use client";

import { useState, useCallback } from "react";

type Status = "idle" | "loading" | "success" | "error";

const ACCEPTED_TYPES = ".csv,.xlsx";
const MAX_SIZE_MB = 5;

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

  const validateFile = (f: File): string | null => {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (!["csv", "xlsx"].includes(ext || "")) {
      return "Please upload a CSV or XLSX file.";
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File must be under ${MAX_SIZE_MB}MB.`;
    }
    return null;
  };

  const handleFileSelect = useCallback(
    (selected: File | null) => {
      if (!selected) {
        setFile(null);
        setError(null);
        return;
      }
      const err = validateFile(selected);
      if (err) {
        setError(err);
        setFile(null);
      } else {
        setFile(selected);
        setError(null);
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFileSelect(f);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    handleFileSelect(f || null);
  };

  const validateEmail = (e: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !email.trim()) {
      setError("Please provide both a file and a valid email.");
      setStatus("error");
      return;
    }
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("email", email.trim());

    try {
      const res = await fetch(`${apiUrl}/api/insight`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      setStatus("success");
      setFile(null);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      <main className="mx-auto max-w-xl px-6 py-16">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50 mb-1">
            Sales Insight Automator
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-8">
            Upload your sales data and receive an AI-generated executive brief in your inbox.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Sales data file (CSV or XLSX)
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                    : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600"
                }`}
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept={ACCEPTED_TYPES}
                  className="hidden"
                  onChange={handleInputChange}
                />
                {file ? (
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    {file.name}
                  </p>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400">
                    Drag and drop or click to upload
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
              >
                Recipient email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                disabled={status === "loading"}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-4 text-red-700 dark:text-red-300 text-sm">
                {error}
              </div>
            )}

            {status === "success" && (
              <div className="rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 p-4 text-green-700 dark:text-green-300 text-sm">
                Summary sent successfully. Check your inbox.
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={status === "loading" || !file || !email.trim()}
                className="flex-1 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 transition-colors flex items-center justify-center gap-2"
              >
                {status === "loading" ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Generate & Send"
                )}
              </button>
              {(status === "success" || status === "error") && (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-3 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Try again
                </button>
              )}
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Max file size: {MAX_SIZE_MB}MB. Supported formats: CSV, XLSX.
        </p>
      </main>
    </div>
  );
}
