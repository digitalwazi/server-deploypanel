import { NextResponse } from "next/server";
import { recordAuditLog } from "../../../_lib/audit-log";

export async function POST(request: Request) {
  const provider = request.headers.get("x-deploypanel-provider") ?? "unknown";
  const body = await request.text();

  await recordAuditLog({
    action: "billing.webhook.received",
    targetType: provider,
    metadata: {
      provider,
      bytes: body.length
    }
  });

  return NextResponse.json({
    status: "received",
    provider
  });
}
