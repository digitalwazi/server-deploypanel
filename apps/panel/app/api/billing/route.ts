import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { dataSource } from "../../_lib/db";
import {
  createHostingPlan,
  listGateways,
  listHostingPlans,
  listInvoices
} from "../../_lib/billing-store";

export async function GET() {
  const denied = await requireApiAccess("billing.manage", ["owner", "admin"]);
  if (denied) return denied;

  return NextResponse.json({
    plans: await listHostingPlans(),
    invoices: await listInvoices(),
    gateways: await listGateways(),
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("billing.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await createHostingPlan({
      name: String(body.name ?? ""),
      priceCents: Number(body.priceCents ?? 0),
      currency: String(body.currency ?? "USD"),
      websiteLimit: Number(body.websiteLimit ?? 1),
      storageMb: Number(body.storageMb ?? 1024),
      databaseLimit: Number(body.databaseLimit ?? 1)
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid billing request."
      },
      { status: 400 }
    );
  }
}
