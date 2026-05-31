import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";
import { installWordPress } from "../../../_lib/wordpress-store";

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await installWordPress({
      domain: String(body.domain ?? ""),
      documentRoot: String(body.documentRoot ?? ""),
      siteTitle: String(body.siteTitle ?? "WordPress Site"),
      adminUser: String(body.adminUser ?? "admin"),
      adminEmail: String(body.adminEmail ?? ""),
      databaseName: String(body.databaseName ?? ""),
      databaseUser: String(body.databaseUser ?? ""),
      databasePassword: String(body.databasePassword ?? "")
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid WordPress install request."
      },
      { status: 400 }
    );
  }
}
