"use server";

import { revalidatePath } from "next/cache";
import { createReseller } from "../_lib/reseller-store";

export async function createResellerAction(formData: FormData) {
  await createReseller({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    packageName: String(formData.get("packageName") ?? "Reseller Starter")
  });

  revalidatePath("/resellers");
}
