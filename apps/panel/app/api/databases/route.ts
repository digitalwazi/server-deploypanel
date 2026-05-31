import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createDatabase, listDatabases } from "../../_lib/database-store";

export async function GET() {
  const denied = await requireApiAccess("databases.view", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    databases: await listDatabases(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createDatabase({
      serverId: String(body.serverId ?? ""),
      websiteId: String(body.websiteId ?? ""),
      engine: String(body.engine ?? "mysql"),
      name: String(body.name ?? ""),
      user: String(body.user ?? ""),
      password: String(body.password ?? "")
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid database request."
      },
      { status: 400 }
    );
  }
}
