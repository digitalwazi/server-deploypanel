"use server";

import { revalidatePath } from "next/cache";
import { createDatabase } from "../_lib/database-store";

export async function createDatabaseAction(formData: FormData) {
  await createDatabase({
    serverId: String(formData.get("serverId") ?? ""),
    websiteId: String(formData.get("websiteId") ?? ""),
    engine: String(formData.get("engine") ?? "mysql"),
    name: String(formData.get("name") ?? ""),
    user: String(formData.get("user") ?? ""),
    password: String(formData.get("password") ?? "")
  });

  revalidatePath("/databases");
}
