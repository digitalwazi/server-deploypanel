import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createServer, listServers } from "../../_lib/server-store";

export async function GET() {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;

  return NextResponse.json({
    servers: await listServers(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;

  const body = await request.json();
  const result = await createServer({
    name: String(body.name ?? "New Server"),
    publicIp: String(body.publicIp ?? "127.0.0.1"),
    provider: String(body.provider ?? "Custom"),
    region: String(body.region ?? "unknown"),
    osName: String(body.osName ?? "Linux"),
    maxWebsites: Number(body.maxWebsites ?? 0)
  });

  return NextResponse.json(result, { status: 201 });
}
