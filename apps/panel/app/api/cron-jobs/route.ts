import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import { createCronJob, listCronJobs } from "../../_lib/cron-store";

export async function GET() {
  const denied = await requireApiAccess("websites.view", ["owner", "admin"]);
  if (denied) return denied;

  return NextResponse.json({
    cronJobs: await listCronJobs(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createCronJob({
      name: String(body.name ?? ""),
      schedule: String(body.schedule ?? ""),
      command: String(body.command ?? ""),
      user: String(body.user ?? "root")
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid cron request."
      },
      { status: 400 }
    );
  }
}
