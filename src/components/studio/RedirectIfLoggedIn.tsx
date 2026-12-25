import { redirect } from "next/navigation";
import { afterLogin } from "@/lib/studio/after-login";
import { getMe } from "@/lib/studio/api";

/**
 * Sends someone who is already logged in straight to their designs, so "Get Started" and the
 * login page never ask them to log in again. Checked with the API, so an expired login is not
 * mistaken for a valid one. Render it inside <Suspense>.
 */
export async function RedirectIfLoggedIn({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await getMe();
  if (me) redirect(me.role === "OLIVED_ADMIN" ? "/studio/admin" : afterLogin((await searchParams)?.to) ?? "/studio/designs");
  return null;
}
