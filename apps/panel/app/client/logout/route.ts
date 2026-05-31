import { redirect } from "next/navigation";
import { clearClientSession } from "../../_lib/client-auth";

export async function GET() {
  await clearClientSession();
  redirect("/client/login");
}
