import { NextResponse } from "next/server";

export async function GET() {
  const agentUrl = process.env.DEPLOYPANEL_AGENT_URL;
  const sharedSecret = process.env.DEPLOYPANEL_AGENT_SHARED_SECRET;

  if (!agentUrl || !sharedSecret) {
    return NextResponse.json(
      {
        status: "unconfigured",
        message: "Agent URL or shared secret is missing."
      },
      { status: 200 }
    );
  }

  try {
    const response = await fetch(`${agentUrl}/v1/system/snapshot`, {
      headers: {
        authorization: `Bearer ${sharedSecret}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "unavailable"
        },
        { status: 200 }
      );
    }

    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json(
      {
        status: "offline"
      },
      { status: 200 }
    );
  }
}
