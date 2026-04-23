import { NextRequest } from "next/server";
import { serviceQueue } from "@/lib/queue";

// Server-Sent Events stream for a single job's status updates.
export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId");
  if (!jobId) {
    return new Response("jobId query param required", { status: 400 });
  }

  const encoder = new TextEncoder();
  const send = (data: Record<string, unknown>) =>
    encoder.encode(`data: ${JSON.stringify(data)}\n\n`);

  const stream = new ReadableStream({
    async start(controller) {
      const poll = async () => {
        try {
          const job = await serviceQueue.getJob(jobId);
          if (!job) {
            controller.enqueue(send({ status: "not_found", jobId }));
            controller.close();
            return;
          }

          const state = await job.getState();
          const progress = job.progress;
          const result = job.returnvalue ?? null;
          const failReason = job.failedReason ?? null;

          controller.enqueue(
            send({ jobId, status: state, progress, result, failReason })
          );

          if (state === "completed" || state === "failed") {
            controller.close();
            return;
          }

          setTimeout(poll, 500);
        } catch {
          controller.close();
        }
      };

      await poll();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
