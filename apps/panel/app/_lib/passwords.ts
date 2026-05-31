import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);
const keyLength = 64;

export async function hashPassword(password: string) {
  if (password.length < 10) {
    throw new Error("Password must be at least 10 characters.");
  }

  const salt = randomBytes(16).toString("base64url");
  const derived = (await scryptAsync(password, salt, keyLength)) as Buffer;
  return `scrypt$${salt}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, hash: string) {
  const [algorithm, salt, stored] = hash.split("$");
  if (algorithm !== "scrypt" || !salt || !stored) {
    return false;
  }

  const derived = (await scryptAsync(password, salt, keyLength)) as Buffer;
  const storedBuffer = Buffer.from(stored, "base64url");

  if (derived.length !== storedBuffer.length) {
    return false;
  }

  return timingSafeEqual(derived, storedBuffer);
}
