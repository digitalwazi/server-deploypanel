import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { listDockerApps, runDockerCompose } from "../../_lib/docker-store";

export async function GET() {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;
  return NextResponse.json({ apps: await listDockerApps() });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("servers.manage", ["owner", "admin"]);
  if (denied) return denied;
  try {
    const body = await request.json();
    return NextResponse.json(await runDockerCompose({
      name: String(body.name ?? ""),
      composePath: String(body.composePath ?? ""),
      action: body.action === "down" ? "down" : "up"
    }));
  } catch (error) {
    return NextResponse.json({ status: "invalid", message: error instanceof Error ? error.message : "Invalid Docker request." }, { status: 400 });
  }
}
