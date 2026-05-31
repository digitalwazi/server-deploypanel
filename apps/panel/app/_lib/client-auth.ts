import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasDatabase, query } from "./db";
import { verifyPassword } from "./passwords";

const cookieName = "deploypanel_client_session";

type ClientSession = {
  clientId: string;
  email: string;
  issuedAt: number;
};

export async function requireClientSession() {
  const session = await getClientSession();
  if (!session) {
    redirect("/client/login");
  }
  return session;
}

export async function getClientSession(): Promise<ClientSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) {
    return null;
  }

  return verifyToken(token);
}

export async function createClientSession(session: Omit<ClientSession, "issuedAt">) {
  const cookieStore = await cookies();
  cookieStore.set(
    cookieName,
    signToken({
      ...session,
      issuedAt: Date.now()
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8
    }
  );
}

export async function clearClientSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function validateClientLogin(email: string, password: string) {
  if (!hasDatabase()) {
    if (email.length > 3 && password.length > 3) {
      return {
        clientId: "demo-client",
        email
      };
    }
    return null;
  }

  const rows = await query<{
    id: string;
    email: string;
    password_hash: string | null;
    status: string;
  }>(
    `SELECT id, email, password_hash, status
     FROM clients
     WHERE email = $1
     LIMIT 1`,
    [email]
  );

  const client = rows[0];
  if (!client || client.status !== "active" || !client.password_hash) {
    return null;
  }

  if (!(await verifyPassword(password, client.password_hash))) {
    return null;
  }

  return {
    clientId: client.id,
    email: client.email
  };
}

function signToken(session: ClientSession) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = createHmac(
    "sha256",
    process.env.DEPLOYPANEL_JWT_SECRET ?? "dev-session-secret"
  )
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifyToken(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }

  const expected = createHmac(
    "sha256",
    process.env.DEPLOYPANEL_JWT_SECRET ?? "dev-session-secret"
  )
    .update(payload)
    .digest("base64url");

  if (!safeEqual(signature, expected)) {
    return null;
  }

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as ClientSession;
    if (Date.now() - session.issuedAt > 1000 * 60 * 60 * 8) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}
