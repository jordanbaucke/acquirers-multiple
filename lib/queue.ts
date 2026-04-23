import { Queue } from "bullmq";
import { redis } from "./redis";

export type ServiceJobData = {
  service: string;
  payload: Record<string, unknown>;
};

export type ServiceJobResult = {
  success: boolean;
  output: unknown;
};

export const serviceQueue = new Queue<ServiceJobData, ServiceJobResult>(
  "service-jobs",
  { connection: redis }
);
