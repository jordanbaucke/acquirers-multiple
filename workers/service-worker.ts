import { Worker, type Job } from "bullmq";
import IORedis from "ioredis";
import type { ServiceJobData, ServiceJobResult } from "../lib/queue";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

// Registry of named services the worker can invoke.
// Add real service implementations here.
const services: Record<
  string,
  (payload: Record<string, unknown>) => Promise<unknown>
> = {
  "echo": async (payload) => payload,
  "reverse-string": async ({ text }) => ({
    result: String(text).split("").reverse().join(""),
  }),
  "delay": async ({ ms = 1000 }) => {
    await new Promise((r) => setTimeout(r, Number(ms)));
    return { waited: ms };
  },
};

const worker = new Worker<ServiceJobData, ServiceJobResult>(
  "service-jobs",
  async (job: Job<ServiceJobData, ServiceJobResult>) => {
    const { service, payload } = job.data;

    await job.updateProgress(10);
    console.log(`[worker] starting job ${job.id} → service="${service}"`);

    const handler = services[service];
    if (!handler) {
      throw new Error(`Unknown service: "${service}"`);
    }

    await job.updateProgress(50);
    const output = await handler(payload);
    await job.updateProgress(100);

    console.log(`[worker] completed job ${job.id}`);
    return { success: true, output };
  },
  { connection, concurrency: 5 }
);

worker.on("completed", (job) => {
  console.log(`[worker] job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`[worker] job ${job?.id} failed:`, err.message);
});

console.log("[worker] listening for service-jobs…");
