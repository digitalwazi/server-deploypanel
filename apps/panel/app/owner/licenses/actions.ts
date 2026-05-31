"use server";

import { revalidatePath } from "next/cache";
import {
  createOwnerLicense,
  updateOwnerLicenseStatus
} from "../../_lib/license-store";
import { requireOwnerSession } from "../../_lib/auth";

export async function createLicenseAction(formData: FormData) {
  await requireOwnerSession();

  await createOwnerLicense({
    customer: String(formData.get("customer") ?? "New Customer"),
    plan: String(formData.get("plan") ?? "regular"),
    domain: String(formData.get("domain") ?? ""),
    maxServers: Number(formData.get("maxServers") ?? 1),
    maxClients: Number(formData.get("maxClients") ?? 10),
    updatesUntil: String(formData.get("updatesUntil") ?? "2027-05-31"),
    whiteLabel: formData.get("whiteLabel") === "on"
  });

  revalidatePath("/owner/licenses");
  revalidatePath("/owner");
}

export async function updateLicenseStatusAction(formData: FormData) {
  await requireOwnerSession();

  await updateOwnerLicenseStatus(
    String(formData.get("licenseKey") ?? ""),
    String(formData.get("status") ?? "")
  );

  revalidatePath("/owner/licenses");
  revalidatePath("/owner");
}
