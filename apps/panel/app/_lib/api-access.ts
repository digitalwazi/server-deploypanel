import { NextResponse } from "next/server";
import { getOwnerSession, isOwnerAuthConfigured } from "./auth";
import { getClientSession } from "./client-auth";
import { can, type RoleName } from "./roles";

export async function requireApiAccess(
  permission: string,
  allowedRoles: RoleName[] = ["owner", "admin"]
) {
  if (!isOwnerAuthConfigured()) {
    return null;
  }

  const ownerSession = await getOwnerSession();
  if (ownerSession && allowedRoles.includes("owner") && can("owner", permission)) {
    return null;
  }

  const clientSession = await getClientSession();
  if (clientSession && allowedRoles.includes("client") && can("client", permission)) {
    return null;
  }

  return NextResponse.json(
    {
      status: "unauthorized",
      message: "Authentication is required for this operation."
    },
    { status: 401 }
  );
}
