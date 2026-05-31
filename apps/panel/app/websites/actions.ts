"use server";

import { revalidatePath } from "next/cache";
import { createWebsite } from "../_lib/website-store";

export async function createWebsiteAction(formData: FormData) {
  await createWebsite({
    domain: String(formData.get("domain") ?? ""),
    client: String(formData.get("client") ?? ""),
    serverId: String(formData.get("serverId") ?? ""),
    appType: String(formData.get("appType") ?? "php"),
    documentRoot: String(formData.get("documentRoot") ?? ""),
    phpVersion: String(formData.get("phpVersion") ?? ""),
    forceHttps: formData.get("forceHttps") === "on"
  });

  revalidatePath("/websites");
}
