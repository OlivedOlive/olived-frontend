import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/studio/AuthForm";
import { RedirectIfLoggedIn } from "@/components/studio/RedirectIfLoggedIn";
import { getStudioI18n } from "@/lib/studio/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getStudioI18n();
  return { title: m.meta.register };
}

export default function RegisterPage() {
  return (
    <>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthForm mode="register" />
    </>
  );
}
