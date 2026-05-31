import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { listPluginRecords, updatePluginStatus } from "../../_lib/plugin-store";

export async function GET() {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;
  return NextResponse.json({ plugins: await listPluginRecords(), source: dataSource() });
}

export async function PATCH(request: Request) {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;
  try {
    const body = await request.json();
    return NextResponse.json(await updatePluginStatus(String(body.slug ?? ""), String(body.status ?? "installed")));
  } catch (error) {
    return NextResponse.json({ status: "invalid", message: error instanceof Error ? error.message : "Invalid plugin request." }, { status: 400 });
  }
}
