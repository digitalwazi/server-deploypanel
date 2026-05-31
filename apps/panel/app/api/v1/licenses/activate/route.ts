import { createHmac } from "crypto";
import { NextResponse } from "next/server";
import { activateOwnerLicense } from "../../../../_lib/license-store";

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
    token: signActivation(activation),
    activation
  });
}

function signActivation(value: unknown) {
  const payload = Buffer.from(JSON.stringify(value)).toString("base64url");
  const secret = process.env.DEPLOYPANEL_LICENSE_SIGNING_SECRET ?? "dev-license-secret";
  const signature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}
