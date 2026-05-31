import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { listBackups, restoreBackup, runBackup } from "../../_lib/backup-store";

export async function GET() {
  const denied = await requireApiAccess("backups.run", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    backups: await listBackups(),
    source: dataSource()
  });
}

export async function PATCH(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await restoreBackup({
      domain: String(body.domain ?? ""),
      documentRoot: String(body.documentRoot ?? ""),
      archivePath: String(body.archivePath ?? "")
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid restore request."
      },
      { status: 400 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("backups.run", ["owner", "admin", "client"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await runBackup({
      websiteId: String(body.websiteId ?? ""),
      domain: String(body.domain ?? ""),
      documentRoot: String(body.documentRoot ?? ""),
      kind: String(body.kind ?? "full"),
      destination: String(body.destination ?? "local")
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid backup request."
      },
      { status: 400 }
    );
  }
}
