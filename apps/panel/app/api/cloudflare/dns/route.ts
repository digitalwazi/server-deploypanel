import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";
import {
  createCloudflareDnsRecord,
  listCloudflareZones
} from "../../../_lib/cloudflare-store";

export async function GET() {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;
  return NextResponse.json(await listCloudflareZones());
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    return NextResponse.json(
      await createCloudflareDnsRecord({
        zoneId: String(body.zoneId ?? ""),
        type: String(body.type ?? "A").toUpperCase(),
        name: String(body.name ?? ""),
        content: String(body.content ?? ""),
        ttl: Number(body.ttl ?? 300),
        proxied: Boolean(body.proxied ?? false)
      })
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message:
          error instanceof Error ? error.message : "Invalid Cloudflare request."
      },
      { status: 400 }
    );
  }
}
