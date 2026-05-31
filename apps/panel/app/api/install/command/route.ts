import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    panelInstall:
      "curl -fsSL https://get.deploypanel.com/install.sh | sudo bash",
    agentInstall:
      "curl -fsSL https://get.deploypanel.com/agent.sh | sudo bash -s -- --panel https://panel.customer.com --token ENROLL_TOKEN",
    licenseCheckUrl: "/api/license/status"
  });
}
