"use server";

import { redirect } from "next/navigation";
import { createClientSession, validateClientLogin } from "../../_lib/client-auth";

export async function clientLoginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const client = await validateClientLogin(email, password);

  if (!client) {
    redirect("/client/login?error=invalid");
  }

  await createClientSession(client);
  redirect("/client");
}
