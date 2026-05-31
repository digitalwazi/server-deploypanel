"use server";

import { runProviderAction } from "../_lib/provider-store";

export async function runProviderActionForm(formData: FormData) {
  await runProviderAction({
    provider: String(formData.get("provider") ?? ""),
    action: String(formData.get("action") ?? "create"),
    serverId: String(formData.get("serverId") ?? ""),
    region: String(formData.get("region") ?? ""),
    image: String(formData.get("image") ?? ""),
    size: String(formData.get("size") ?? "")
  });
}
