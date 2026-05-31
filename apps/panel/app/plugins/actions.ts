"use server";

import { revalidatePath } from "next/cache";
import { updatePluginStatus } from "../_lib/plugin-store";

export async function updatePluginAction(formData: FormData) {
  await updatePluginStatus(
    String(formData.get("slug") ?? ""),
    String(formData.get("status") ?? "installed")
  );

  revalidatePath("/plugins");
}
