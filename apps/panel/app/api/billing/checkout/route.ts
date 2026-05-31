import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";
import { recordAuditLog } from "../../../_lib/audit-log";
import { createCheckout } from "../../../_lib/payment-providers";

export async function POST(request: Request) {
  const denied = await requireApiAccess("billing.manage", ["owner", "admin"]);
  if (denied) return denied;

  const body = await request.json();
  const provider = String(body.provider ?? "");

  if (!["stripe", "razorpay", "paypal"].includes(provider)) {
    return NextResponse.json(
      {
        status: "invalid",
        message: "Unsupported payment provider."
      },
      { status: 400 }
    );
  }

  await recordAuditLog({
    action: "billing.checkout.create",
    targetType: provider,
    metadata: {
      provider,
      amountCents: body.amountCents,
    }
  });

  return NextResponse.json(
    await createCheckout({
      provider,
      amountCents: Number(body.amountCents ?? 0),
      currency: String(body.currency ?? "USD"),
      description: String(body.description ?? "DeployPanel invoice"),
      successUrl: String(
        body.successUrl ??
          `${process.env.DEPLOYPANEL_APP_URL ?? "http://localhost:3000"}/billing?status=success`
      ),
      cancelUrl: String(
        body.cancelUrl ??
          `${process.env.DEPLOYPANEL_APP_URL ?? "http://localhost:3000"}/billing?status=cancelled`
      )
    })
  );
}
