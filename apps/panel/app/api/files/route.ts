import { NextResponse } from "next/server";
import { requireApiAccess } from "../../_lib/api-access";
import { listFiles, readFile, writeFile } from "../../_lib/file-store";

export async function GET(request: Request) {
  const denied = await requireApiAccess("websites.view", ["owner", "admin"]);
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path") ?? "/var/www";
  const mode = searchParams.get("mode") ?? "list";

  try {
    const result = mode === "read" ? await readFile(path) : await listFiles(path);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid file request."
      },
      { status: 400 }
    );
  }
}

export async function POST(request: Request) {
  const denied = await requireApiAccess("websites.manage", ["owner", "admin"]);
  if (denied) return denied;

  try {
    const body = await request.json();
    const result = await writeFile(String(body.path ?? ""), String(body.content ?? ""));
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        status: "invalid",
        message: error instanceof Error ? error.message : "Invalid file write."
      },
      { status: 400 }
    );
  }
}
