import { endSession } from "@/features/auth/server/session";
import { fail, ok } from "@/lib/security";

export async function POST() {
  try {
    await endSession();
    return ok({ success: true });
  } catch (error) {
    console.error("[wallet/logout]", error);
    return fail(500, "logout_failed", "Unable to log out right now. Please try again.");
  }
}
