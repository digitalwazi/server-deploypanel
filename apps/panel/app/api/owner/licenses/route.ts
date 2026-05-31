import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";
import { requireOwnerSession } from "../../../_lib/auth";
import { dataSource, hasDatabase } from "../../../_lib/db";
import {
  createOwnerLicense,
  listOwnerLicenses,
  updateOwnerLicenseStatus
} from "../../../_lib/license-store";

export async function GET() {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;

  await requireOwnerSession();
  const licenses = await listOwnerLicenses();

  return NextResponse.json({
    licenses,
    source: dataSource()
  });
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;

  await requireOwnerSession();
  const body = await request.json();
  const result = await createOwnerLicense({
    customer: String(body.customer ?? "New Customer"),
    plan: String(body.plan ?? "regular"),
    domain: String(body.domain ?? ""),
    maxServers: Number(body.maxServers ?? 1),
    maxClients: Number(body.maxClients ?? 10),
    updatesUntil: String(body.updatesUntil ?? "2027-05-31"),
    whiteLabel: Boolean(body.whiteLabel)
  });

  return NextResponse.json(
    {
      ...result,
      message: hasDatabase()
        ? "License created."
        : "Configure PostgreSQL to persist this license."
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const denied = await requireApiAccess("owner.licenses.manage", ["owner"]);
  if (denied) return denied;

  await requireOwnerSession();
  const body = await request.json();
  const result = await updateOwnerLicenseStatus(
    String(body.licenseKey ?? ""),
    String(body.status ?? "")
  );

  return NextResponse.json(result);
}
