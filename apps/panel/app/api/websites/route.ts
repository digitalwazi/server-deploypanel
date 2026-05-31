import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createWebsite, listWebsites } from "../../_lib/website-store";

export async function GET() {
  const denied = await requireApiAccess("websites.view", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    websites: await listWebsites(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createWebsite({
      domain: String(body.domain ?? ""),
      client: String(body.client ?? ""),
      serverId: String(body.serverId ?? ""),
      appType: String(body.appType ?? "php"),
      documentRoot: String(body.documentRoot ?? ""),
      phpVersion: String(body.phpVersion ?? ""),
      forceHttps: Boolean(body.forceHttps ?? true)
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid website request."
      },
      { status: 400 }
    );
  }
}
