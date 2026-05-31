import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { issueCertificate, listCertificates } from "../../_lib/ssl-store";

export async function GET() {
  const denied = await requireApiAccess("websites.view", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    certificates: await listCertificates(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await issueCertificate({
      websiteId: String(body.websiteId ?? ""),
      domain: String(body.domain ?? ""),
      email: String(body.email ?? ""),
      wildcard: Boolean(body.wildcard ?? false),
      forceHttps: Boolean(body.forceHttps ?? true)
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid SSL request."
      },
      { status: 400 }
    );
  }
}
