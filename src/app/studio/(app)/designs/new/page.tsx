import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/studio/Loading";
import { NewDesignForm } from "@/components/studio/NewDesignForm";
import { StudioGate } from "@/components/studio/StudioGate";
import { apiGet } from "@/lib/studio/api";
import { EDITOR } from "@/lib/studio/i18n/editor";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { getStudioI18n } from "@/lib/studio/i18n/server";
import type { Market, Me, Product } from "@/lib/studio/types";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getStudioI18n();
  return { title: EDITOR[locale].pages.newMeta };
}

export default async function NewDesignPage() {
  const { locale } = await getStudioI18n();
  const t = EDITOR[locale].pages;
  return (
    <div className="grid gap-6">
      <Suspense><StudioGate page="/studio/designs/new" /></Suspense>
      <h1 className="text-5xl">{t.newTitle}</h1>
      <Suspense fallback={<Loading label={t.loadingCatalog} />}>
        <CatalogForm />
      </Suspense>
    </div>
  );
}

async function CatalogForm() {
  const [{ user }, { products }, { markets }, { locale }] = await Promise.all([
    apiGet<Me>("/auth/me"),
    apiGet<{ products: Product[] }>("/catalog/products"),
    apiGet<{ markets: Market[] }>("/catalog/markets"),
    getStudioI18n(),
  ]);
  const text = EDITOR[locale];

  if (products.length === 0 || markets.length === 0) {
    return <p className="text-mid">{text.pages.catalogNotReady}</p>;
  }
  return (
    <EditorI18nProvider messages={text}>
      <NewDesignForm userId={user.id} products={products} markets={markets} />
    </EditorI18nProvider>
  );
}
