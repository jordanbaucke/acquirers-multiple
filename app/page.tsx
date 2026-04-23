"use client";

import { useState, useRef } from "react";

type JobStatus =
  | "idle"
  | "queued"
  | "active"
  | "completed"
  | "failed"
  | "not_found";

type JobEntry = {
  id: string;
  service: string;
  status: JobStatus;
  progress: number;
  result: unknown;
  failReason: string | null;
};

const SERVICES = [
  { id: "echo", label: "Echo", defaultPayload: '{"message": "hello world"}' },
  {
    id: "reverse-string",
    label: "Reverse String",
    defaultPayload: '{"text": "acquirers-multiple"}',
  },
  { id: "delay", label: "Delay (ms)", defaultPayload: '{"ms": 2000}' },
];

export default function Home() {
  const [selectedService, setSelectedService] = useState(SERVICES[0].id);
  const [payload, setPayload] = useState(SERVICES[0].defaultPayload);
  const [jobs, setJobs] = useState<JobEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const eventSources = useRef<Map<string, EventSource>>(new Map());

  const updateJob = (id: string, patch: Partial<JobEntry>) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, ...patch } : j))
    );
  };

  const watchJob = (jobId: string) => {
    if (eventSources.current.has(jobId)) return;

    const es = new EventSource(`/api/status?jobId=${jobId}`);
    eventSources.current.set(jobId, es);

    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      updateJob(jobId, {
        status: data.status,
        progress: typeof data.progress === "number" ? data.progress : 0,
        result: data.result,
        failReason: data.failReason ?? null,
      });

      if (data.status === "completed" || data.status === "failed") {
        es.close();
        eventSources.current.delete(jobId);
      }
    };

    es.onerror = () => {
      es.close();
      eventSources.current.delete(jobId);
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let parsedPayload: Record<string, unknown> = {};
    try {
      parsedPayload = JSON.parse(payload);
    } catch {
      alert("Payload must be valid JSON");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: selectedService, payload: parsedPayload }),
      });
      const { jobId } = await res.json();
      const entry: JobEntry = {
        id: jobId,
        service: selectedService,
        status: "queued",
        progress: 0,
        result: null,
        failReason: null,
      };
      setJobs((prev) => [entry, ...prev]);
      watchJob(jobId);
    } finally {
      setSubmitting(false);
    }
  };

  const handleServiceChange = (svcId: string) => {
    setSelectedService(svcId);
    const svc = SERVICES.find((s) => s.id === svcId);
    if (svc) setPayload(svc.defaultPayload);
  };

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Acquirers Multiple
          </h1>
          <p className="mt-1 text-gray-400 text-sm">
            Submit background service jobs and watch them run in real-time.
          </p>
        </div>

        {/* Job Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white">Run a Service</h2>

          <div className="space-y-2">
            <label className="text-sm text-gray-400">Service</label>
            <div className="flex gap-2 flex-wrap">
              {SERVICES.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleServiceChange(svc.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    selectedService === svc.id
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  }`}
                >
                  {svc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-400">Payload (JSON)</label>
            <textarea
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              rows={3}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {submitting ? "Submitting…" : "Submit Job"}
          </button>
        </form>

        {/* Job List */}
        {jobs.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white">Jobs</h2>
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function JobCard({ job }: { job: JobEntry }) {
  const statusColors: Record<JobStatus, string> = {
    idle: "text-gray-400",
    queued: "text-yellow-400",
    active: "text-blue-400",
    completed: "text-green-400",
    failed: "text-red-400",
    not_found: "text-gray-500",
  };

  const statusDot: Record<JobStatus, string> = {
    idle: "bg-gray-500",
    queued: "bg-yellow-400 animate-pulse",
    active: "bg-blue-400 animate-pulse",
    completed: "bg-green-400",
    failed: "bg-red-400",
    not_found: "bg-gray-500",
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${statusDot[job.status]}`} />
          <span className="font-mono text-xs text-gray-500">{job.id}</span>
          <span className="text-sm text-gray-300 font-medium">{job.service}</span>
        </div>
        <span className={`text-sm font-semibold ${statusColors[job.status]}`}>
          {job.status}
        </span>
      </div>

      {/* Progress bar */}
      {(job.status === "active" || job.status === "queued") && (
        <div className="w-full bg-gray-800 rounded-full h-1.5">
          <div
            className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${job.progress}%` }}
          />
        </div>
      )}

      {/* Result */}
      {job.status === "completed" && job.result !== null && (
        <pre className="text-xs bg-gray-800 rounded-lg p-3 text-green-300 overflow-auto">
          {JSON.stringify(job.result, null, 2)}
        </pre>
      )}

      {/* Error */}
      {job.status === "failed" && job.failReason && (
        <p className="text-xs text-red-400 bg-red-950/40 rounded-lg p-3">
          {job.failReason}
        </p>
      )}
    </div>
  );
}
