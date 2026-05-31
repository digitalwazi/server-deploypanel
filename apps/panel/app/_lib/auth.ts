import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const sessionCookieName = "deploypanel_owner_session";

export type OwnerSession = {
  email: string;
  issuedAt: number;
};

export function isOwnerAuthConfigured() {
  return Boolean(
    process.env.DEPLOYPANEL_OWNER_EMAIL &&
      process.env.DEPLOYPANEL_OWNER_PASSWORD &&
      process.env.DEPLOYPANEL_JWT_SECRET
  );
}

export async function requireOwnerSession() {
  if (!isOwnerAuthConfigured()) {
    return {
      email: "demo-owner@deploypanel.local",
      issuedAt: Date.now(),
      demo: true
    };
  }

  const session = await getOwnerSession();
  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function getOwnerSession(): Promise<OwnerSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

export async function createOwnerSession(email: string) {
  const cookieStore = await cookies();
  const token = signSessionToken({
    email,
    issuedAt: Date.now()
  });

  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12
  });
}

export async function clearOwnerSession() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookieName);
}

export function validateOwnerCredentials(email: string, password: string) {
  const expectedEmail = process.env.DEPLOYPANEL_OWNER_EMAIL;
  const expectedPassword = process.env.DEPLOYPANEL_OWNER_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return email.length > 3 && password.length > 3;
  }

  return safeEqual(email, expectedEmail) && safeEqual(password, expectedPassword);
}

function signSessionToken(session: OwnerSession) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

function verifySessionToken(token: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }

  if (!safeEqual(signature, sign(payload))) {
    return null;
  }

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as OwnerSession;

    if (Date.now() - session.issuedAt > 1000 * 60 * 60 * 12) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

function sign(payload: string) {
  const secret = process.env.DEPLOYPANEL_JWT_SECRET ?? "dev-session-secret";
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}
