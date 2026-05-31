import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { listProviderIntegrations, runProviderAction } from "../../_lib/provider-store";

export async function GET() {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;
  return NextResponse.json({ providers: listProviderIntegrations() });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;
  try {
    return NextResponse.json(await runProviderAction(await request.json()));
  } catch (error) {
    return NextResponse.json({ status: "invalid", message: error instanceof Error ? error.message : "Invalid provider request." }, { status: 400 });
  }
}
