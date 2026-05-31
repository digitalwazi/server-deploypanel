import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createDnsRecord, listDnsRecords } from "../../_lib/dns-store";

export async function GET() {
  const denied = await requireApiAccess("websites.view", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    records: await listDnsRecords(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createDnsRecord({
      domain: String(body.domain ?? ""),
      type: String(body.type ?? "A").toUpperCase(),
      name: String(body.name ?? "@"),
      value: String(body.value ?? ""),
      ttl: Number(body.ttl ?? 300)
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { status: "invalid", message: error instanceof Error ? error.message : "Invalid DNS request." },
      { status: 400 }
    );
  }
}
