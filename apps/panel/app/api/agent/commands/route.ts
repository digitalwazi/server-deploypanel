import { NextResponse } from "next/server";
import { dispatchAgentCommand } from "../../../_lib/agent-command";

export async function POST(request: Request) {
  const body = await request.json();
  const operation = String(body.operation ?? "");

  try {
    return NextResponse.json(
      await dispatchAgentCommand({
        operation,
        target: String(body.target ?? ""),
        params: body.params ?? {},
        dryRun: body.dryRun !== false
      })
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        operation,
        message: error instanceof Error ? error.message : "Command failed."
      },
      { status: 400 }
    );
  }
}
