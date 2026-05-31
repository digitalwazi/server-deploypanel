"use server";

import { revalidatePath } from "next/cache";
import { restoreBackup, runBackup } from "../_lib/backup-store";

export async function runBackupAction(formData: FormData) {
  await runBackup({
    domain: String(formData.get("domain") ?? ""),
    documentRoot: String(formData.get("documentRoot") ?? ""),
    kind: String(formData.get("kind") ?? "full"),
    destination: String(formData.get("destination") ?? "local")
  });

  revalidatePath("/backups");
}

export async function restoreBackupAction(formData: FormData) {
  await restoreBackup({
    domain: String(formData.get("domain") ?? ""),
    documentRoot: String(formData.get("documentRoot") ?? ""),
    archivePath: String(formData.get("archivePath") ?? "")
  });

  revalidatePath("/backups");
}
