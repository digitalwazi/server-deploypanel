import { NextResponse } from "next/server";
import { enrollAgent } from "../../../../_lib/server-store";

export async function POST(request: Request) {
  const body = await request.json();
  const token = String(body.token ?? "");
  const fingerprint = String(body.fingerprint ?? "");

  if (!token || !fingerprint) {
    return NextResponse.json(
      {
        status: "invalid",
        message: "token and fingerprint are required."
      },
      { status: 400 }
    );
  }

  const result = await enrollAgent({
    token,
    fingerprint,
    hostname: String(body.hostname ?? "unknown"),
    publicIp: String(body.publicIp ?? "127.0.0.1"),
    osName: String(body.osName ?? "Linux"),
    arch: String(body.arch ?? "unknown"),
    agentVersion: String(body.agentVersion ?? "unknown")
  });

  if (!result) {
    return NextResponse.json(
      {
        status: "invalid"
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    status: "enrolled",
    ...result
  });
}
