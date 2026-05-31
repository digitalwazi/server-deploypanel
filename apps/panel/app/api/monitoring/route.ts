import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { runMonitoringCheck } from "../../_lib/advanced-store";

export async function POST(request: Request) {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;
  const body = await request.json();
  return NextResponse.json(await runMonitoringCheck(String(body.target ?? "localhost")));
}
