"use server";

import { revalidatePath } from "next/cache";
import { createCronJob } from "../_lib/cron-store";

export async function createCronJobAction(formData: FormData) {
  await createCronJob({
    name: String(formData.get("name") ?? ""),
    schedule: String(formData.get("schedule") ?? ""),
    command: String(formData.get("command") ?? ""),
    user: String(formData.get("user") ?? "root")
  });

  revalidatePath("/cron-jobs");
}
