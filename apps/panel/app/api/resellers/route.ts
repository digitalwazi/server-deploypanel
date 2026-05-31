import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createReseller, listResellers } from "../../_lib/reseller-store";

export async function GET() {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;
  return NextResponse.json({ resellers: await listResellers(), source: dataSource() });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;
  try {
    const body = await request.json();
    return NextResponse.json(await createReseller({
      name: String(body.name ?? ""),
      email: String(body.email ?? ""),
      packageName: String(body.packageName ?? "Reseller Starter")
    }), { status: 201 });
  } catch (error) {
    return NextResponse.json({ status: "invalid", message: error instanceof Error ? error.message : "Invalid reseller request." }, { status: 400 });
  }
}
