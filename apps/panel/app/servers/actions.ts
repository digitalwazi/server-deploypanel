"use server";

import { revalidatePath } from "next/cache";
import {
  createEnrollmentTokenForServer,
  createServer
} from "../_lib/server-store";

export async function createServerAction(formData: FormData) {
  await createServer({
    name: String(formData.get("name") ?? "New Server"),
    publicIp: String(formData.get("publicIp") ?? "127.0.0.1"),
    provider: String(formData.get("provider") ?? "Custom"),
    region: String(formData.get("region") ?? "unknown"),
    osName: String(formData.get("osName") ?? "Linux"),
    maxWebsites: Number(formData.get("maxWebsites") ?? 0)
  });

  revalidatePath("/servers");
}

export async function createEnrollmentAction(formData: FormData) {
  await createEnrollmentTokenForServer(String(formData.get("serverId") ?? ""));
  revalidatePath("/servers");
}
