import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";

export async function POST(request: Request) {
  const denied = await requireApiAccess("billing.manage", ["owner", "admin"]);
  if (denied) return denied;

  const body = await request.json();
  const baseUrl = process.env.WOOCOMMERCE_API_URL;
  const consumerKey = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const consumerSecret = process.env.WOOCOMMERCE_CONSUMER_SECRET;

  if (!baseUrl || !consumerKey || !consumerSecret) {
    return NextResponse.json({
      status: "not_configured",
      integration: "woocommerce"
    });
  }

  const resourceMap: Record<string, string> = {
    "orders.list": "orders",
    "customers.list": "customers",
    "products.list": "products",
    "order.get": `orders/${String(body.id ?? "")}`,
    "customer.get": `customers/${String(body.id ?? "")}`
  };
  const action = String(body.action ?? "orders.list");
  const resource = resourceMap[action];

  if (!resource || resource.includes("undefined")) {
    return NextResponse.json({ status: "invalid", message: "Unsupported WooCommerce resource." }, { status: 400 });
  }

  const url = new URL(`/wp-json/wc/v3/${resource}`, baseUrl);
  url.searchParams.set("consumer_key", consumerKey);
  url.searchParams.set("consumer_secret", consumerSecret);

  const response = await fetch(url);
  return NextResponse.json({
    status: response.ok ? "ok" : "provider_error",
    response: await response.json()
  });
}
