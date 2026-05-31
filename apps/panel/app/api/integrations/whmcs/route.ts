import { NextResponse } from "next/server";
import { requireApiAccess } from "../../../_lib/api-access";

export async function POST(request: Request) {
  const denied = await requireApiAccess("billing.manage", ["owner", "admin"]);
  if (denied) return denied;

  const body = await request.json();
  const endpoint = process.env.WHMCS_API_URL;
  const identifier = process.env.WHMCS_API_IDENTIFIER;
  const secret = process.env.WHMCS_API_SECRET;

  if (!endpoint || !identifier || !secret) {
    return NextResponse.json({
      status: "not_configured",
      integration: "whmcs"
    });
  }

  const requestedAction = String(body.action ?? "clients.list");
  const actionMap: Record<string, string> = {
    "clients.list": "GetClients",
    "client.get": "GetClientsDetails",
    "invoice.create": "CreateInvoice",
    "service.update": "UpdateClientProduct",
    "module.create": "ModuleCreate",
    "module.suspend": "ModuleSuspend",
    "module.unsuspend": "ModuleUnsuspend",
    "module.terminate": "ModuleTerminate"
  };

  const action = actionMap[requestedAction];
  if (!action) {
    return NextResponse.json(
      { status: "invalid", message: "Unsupported WHMCS action." },
      { status: 400 }
    );
  }

  const form = new URLSearchParams({
    identifier,
    secret,
    action,
    responsetype: "json"
  });

  for (const [key, value] of Object.entries(body.params ?? {})) {
    form.set(key, String(value));
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form
  });

  return NextResponse.json({
    status: response.ok ? "ok" : "provider_error",
    response: await response.json()
  });
}
