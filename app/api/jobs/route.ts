import { NextRequest, NextResponse } from "next/server";
import { serviceQueue } from "@/lib/queue";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { service, payload } = body as {
    service: string;
    payload: Record<string, unknown>;
  };

  if (!service) {
    return NextResponse.json({ error: "service is required" }, { status: 400 });
  }

  const job = await serviceQueue.add(service, { service, payload: payload ?? {} });

  return NextResponse.json({ jobId: job.id });
}
