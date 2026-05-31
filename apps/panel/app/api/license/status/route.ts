import { NextResponse } from "next/server";
import { activateOwnerLicense } from "../../../_lib/license-store";

export async function GET() {
  const licenseKey = process.env.DEPLOYPANEL_LICENSE_KEY;
  const licenseApiUrl = process.env.DEPLOYPANEL_LICENSE_API_URL;

  if (!licenseKey || !licenseApiUrl) {
    return NextResponse.json(
      {
        status: "unconfigured",
        message: "License key or license API URL is missing."
      },
      { status: 200 }
    );
  }

  try {
    const response = await fetch(`${licenseApiUrl}/v1/licenses/check`, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        licenseKey,
        domain: process.env.DEPLOYPANEL_APP_URL,
        fingerprint: process.env.DEPLOYPANEL_SERVER_FINGERPRINT ?? "unknown"
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "invalid",
          grace: true
        },
        { status: 200 }
      );
    }

    const license = await response.json();
    return NextResponse.json(license);
  } catch {
    return NextResponse.json(
      {
        status: "unknown",
        grace: true,
        message: "License server is unreachable. Cached license grace should apply."
      },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const licenseKey = String(body.licenseKey ?? "");
  const domain = String(body.domain ?? "");
  const fingerprint = String(body.fingerprint ?? "");

  if (!licenseKey || !domain || !fingerprint) {
    return NextResponse.json(
      {
        status: "invalid",
        message: "licenseKey, domain, and fingerprint are required."
      },
      { status: 400 }
    );
  }

  const activation = await activateOwnerLicense({
    licenseKey,
    domain,
    fingerprint
  });

  if (!activation) {
    return NextResponse.json(
      {
        status: "invalid"
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    status: "active",
    activation
  });
}
