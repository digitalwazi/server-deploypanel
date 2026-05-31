"use server";

import { redirect } from "next/navigation";
import { createOwnerSession, validateOwnerCredentials } from "../_lib/auth";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!validateOwnerCredentials(email, password)) {
    redirect("/login?error=invalid");
  }

  await createOwnerSession(email);
  redirect("/owner");
}
