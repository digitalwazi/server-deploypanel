"use server";

import { revalidatePath } from "next/cache";
import { runDeployment } from "../_lib/deploy-store";

export async function runDeploymentAction(formData: FormData) {
  await runDeployment({
    domain: String(formData.get("domain") ?? ""),
    repository: String(formData.get("repository") ?? ""),
    branch: String(formData.get("branch") ?? "main"),
    documentRoot: String(formData.get("documentRoot") ?? ""),
    buildCommand: String(formData.get("buildCommand") ?? ""),
    startCommand: String(formData.get("startCommand") ?? "")
  });

  revalidatePath("/git-deploy");
}
