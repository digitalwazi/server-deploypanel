export async function createCheckout(input: {
  provider: string;
  amountCents: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
}) {
  if (input.provider === "stripe") {
    return createStripeCheckout(input);
  }
  if (input.provider === "razorpay") {
    return createRazorpayOrder(input);
  }
  if (input.provider === "paypal") {
    return createPayPalOrder(input);
  }
  throw new Error("Unsupported payment provider.");
}

async function createStripeCheckout(input: {
  amountCents: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    return { status: "not_configured", provider: "stripe" };
  }

  const body = new URLSearchParams({
    mode: "payment",
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": input.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(input.amountCents),
    "line_items[0][price_data][product_data][name]": input.description
  });

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${secret}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body
  });

  return {
    status: response.ok ? "created" : "provider_error",
    provider: "stripe",
    response: await response.json()
  };
}

async function createRazorpayOrder(input: {
  amountCents: number;
  currency: string;
  description: string;
}) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return { status: "not_configured", provider: "razorpay" };
  }

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      amount: input.amountCents,
      currency: input.currency,
      receipt: `dp_${Date.now()}`,
      notes: { description: input.description }
    })
  });

  return {
    status: response.ok ? "created" : "provider_error",
    provider: "razorpay",
    response: await response.json()
  };
}

async function createPayPalOrder(input: {
  amountCents: number;
  currency: string;
  description: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_API_BASE_URL ?? "https://api-m.sandbox.paypal.com";
  if (!clientId || !secret) {
    return { status: "not_configured", provider: "paypal" };
  }

  const tokenResponse = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });
  const token = await tokenResponse.json();
  if (!tokenResponse.ok) {
    return { status: "provider_error", provider: "paypal", response: token };
  }

  const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token.access_token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          description: input.description,
          amount: {
            currency_code: input.currency,
            value: (input.amountCents / 100).toFixed(2)
          }
        }
      ],
      application_context: {
        return_url: input.successUrl,
        cancel_url: input.cancelUrl
      }
    })
  });

  return {
    status: response.ok ? "created" : "provider_error",
    provider: "paypal",
    response: await response.json()
  };
}
