import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { listPhpRuntimes, restartPhpFpm } from "../../_lib/php-store";

export async function GET() {
  const denied = await requireApiAccess("websites.view", ["owner", "admin"]);
  if (denied) return denied;

  return NextResponse.json({ runtimes: await listPhpRuntimes() });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    return NextResponse.json(await restartPhpFpm(String(body.version ?? "8.3")));
  } catch (error) {
    return NextResponse.json(
      { status: "invalid", message: error instanceof Error ? error.message : "Invalid PHP request." },
      { status: 400 }
    );
  }
}
