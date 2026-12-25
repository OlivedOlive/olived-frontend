import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/studio/AuthForm";
import { RedirectIfLoggedIn } from "@/components/studio/RedirectIfLoggedIn";
import { pageStates } from "@/lib/site-pages";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.register };
}

/** While the director keeps sign-ups closed, the page leads to the login. */
async function SignUpsOpen() {
  if ((await pageStates()).removed.includes("/studio/register")) redirect("/studio/login");
  return null;
}

export default function RegisterPage({ searchParams }: PageProps<"/studio/register">) {
  return (
    <>
      <Suspense>
        <RedirectIfLoggedIn searchParams={searchParams} />
        <SignUpsOpen />
      </Suspense>
      <AuthForm mode="register" />
    </>
  );
}
