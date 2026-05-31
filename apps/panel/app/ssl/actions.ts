"use server";

import { revalidatePath } from "next/cache";
import { issueCertificate } from "../_lib/ssl-store";

export async function issueSSLAction(formData: FormData) {
  await issueCertificate({
    domain: String(formData.get("domain") ?? ""),
    email: String(formData.get("email") ?? ""),
    wildcard: formData.get("wildcard") === "on",
    forceHttps: formData.get("forceHttps") === "on"
  });

  revalidatePath("/ssl");
}
