import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { listDeployments, runDeployment } from "../../_lib/deploy-store";

export async function GET() {
  const denied = await requireApiAccess("deployments.run", ["owner", "admin", "client"]);
  if (denied) return denied;

  return NextResponse.json({
    deployments: await listDeployments(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("deployments.run", ["owner", "admin", "client"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await runDeployment({
      websiteId: String(body.websiteId ?? ""),
      domain: String(body.domain ?? ""),
      repository: String(body.repository ?? ""),
      branch: String(body.branch ?? "main"),
      documentRoot: String(body.documentRoot ?? ""),
      buildCommand: String(body.buildCommand ?? ""),
      startCommand: String(body.startCommand ?? "")
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid deployment request."
      },
      { status: 400 }
    );
  }
}
