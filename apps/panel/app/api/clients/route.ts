import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { recordAuditLog } from "../../_lib/audit-log";
import { createClient, listClients } from "../../_lib/client-store";
import { dataSource } from "../../_lib/db";

export async function GET() {
  const denied = await requireApiAccess("clients.manage", ["owner", "admin"]);
  if (denied) return denied;

  return NextResponse.json({
    clients: await listClients(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("clients.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createClient({
      name: String(body.name ?? ""),
      email: String(body.email ?? "")
    });
    await recordAuditLog({
      action: "client.create",
      targetType: "client",
      metadata: result
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid client request."
      },
      { status: 400 }
    );
  }
}
