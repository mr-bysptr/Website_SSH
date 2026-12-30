import { productTerm } from "@/lib/product-id";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2, MessageSquare } from "lucide-react";

import { CTABanner } from "@/components/site/cta-banner";
import { InquiryForm } from "@/components/site/inquiry-form";
import { PageHero, SectionHeading } from "@/components/site/page-hero";
import { ProductCard } from "@/components/site/product-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { resolveImg } from "@/lib/assets";
import {
  getLocalizedProducts,
  gasLabel,
  products,
  site,
  productName,
  buildWhatsAppUrl,
} from "@/lib/site";
import { useLanguage } from "@/lib/language-context";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    return {
      meta: [
        { title: `${productName(p)} — ${site.name}` },
        { name: "description", content: p.short },
        { property: "og:title", content: `${productName(p)}` },
        { property: "og:description", content: p.short },
        { property: "og:type", content: "product" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: `${productName(p)}`,
            brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
            description: p.short,
            category: p.category,
          }),
        },
      ],
    };
  },
  component: ProductDetail,
  notFoundComponent: function MissingDetail() {
    const { t } = useLanguage();
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-heading text-3xl font-bold">
          {t("Produk tidak ditemukan", "Product not found")}
        </h1>
        <Link to="/products" className="mt-4 inline-block text-primary">
          {t("Lihat katalog", "Browse catalogue")}
        </Link>
      </div>
    );
  },
});

function ProductDetail() {
  const { t, language } = useLanguage();
  const { product: original } = Route.useLoaderData();
  const catalog = getLocalizedProducts(language);
  const product = catalog.find((p) => p.slug === original.slug) ?? original;
  const related = catalog
    .filter((p) => p.slug !== product.slug && p.type === product.type)
    .slice(0, 3);
  const message = t(
    `Halo ${site.name}, saya ingin meminta penawaran untuk ${productName(product)}.`,
    `Hello ${site.name}, I would like a quotation for the ${productName(product)}.`,
  );

  return (
    <>
      <PageHero
        eyebrow={product.brand || product.type}
        title={product.name}
        description={product.short}
        breadcrumbs={[
          { label: t("Produk", "Products"), to: "/products" },
          { label: `${productName(product)}` },
        ]}
      />

      <section className="container-page py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="aspect-square overflow-hidden rounded-xl bg-white p-8">
              <img
                src={resolveImg(product.image)}
                alt={`${productName(product)}`}
                loading="eager"
                className="h-full w-full object-contain"
              />
            </div>
            {product.type === "Breathing Apparatus" && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {t(
                  "Model dan spesifikasi dikonfirmasi saat penawaran.",
                  "Model and specifications are confirmed at quotation.",
                )}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.gases.map((g: string) => (
                <span
                  key={g}
                  className="rounded border border-border bg-muted px-2 py-1 text-[10px] font-medium"
                >
                  {gasLabel(g, language)}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              {product.brand && product.brand + " · "}
              {product.type === "Breathing Apparatus"
                ? product.type
                : product.type === "Portable"
                  ? t("Portabel", "Portable")
                  : t("Tetap", "Fixed")}{" "}
              · {t(productTerm(product.category), product.category)}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground md:text-4xl">
              {product.name}
            </h2>
            <p className="mt-4 text-base text-muted-foreground">{product.short}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/contact"
                search={{ product: product.slug }}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card hover:bg-primary-hover"
              >
                <MessageSquare className="h-4 w-4" /> {t("Minta penawaran", "Request quotation")}
              </Link>
              <a
                href={buildWhatsAppUrl(message)}
                target="_blank"
                rel="noopener"
                className="inline-flex h-12 items-center gap-2 rounded-md border border-border px-6 text-sm font-semibold text-foreground hover:bg-muted"
              >
                WhatsApp
              </a>
            </div>

            <div className="mt-8">
              <Tabs defaultValue="features">
                <TabsList className="mb-4">
                  <TabsTrigger value="features">{t("Fitur", "Features")}</TabsTrigger>
                  <TabsTrigger value="specs">{t("Spesifikasi", "Specifications")}</TabsTrigger>
                </TabsList>
                <TabsContent value="features">
                  <ul className="space-y-2">
                    {product.features.map((f: string) => (
                      <li key={f} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span className="text-sm text-foreground/80">{f}</span>
                      </li>
                    ))}
                  </ul>
                </TabsContent>
                <TabsContent value="specs">
                  <dl className="divide-y divide-border rounded-xl border border-border bg-surface">
                    {product.specs.map((s: { label: string; value: string }) => (
                      <div
                        key={s.label}
                        className="grid grid-cols-[40%_minmax(0,1fr)] [overflow-wrap:anywhere] gap-4 p-3 text-sm"
                      >
                        <dt className="font-semibold text-muted-foreground">{s.label}</dt>
                        <dd className="text-foreground">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border bg-muted/40 py-16">
          <div className="container-page">
            <SectionHeading
              eyebrow={t("Produk terkait", "Related products")}
              title={t("Pilihan lainnya", "You might also consider.")}
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading
            eyebrow={t("Permintaan", "Enquire")}
            title={t(
              "Tanyakan harga, ketersediaan, atau kalibrasi.",
              "Ask about pricing, availability or calibration.",
            )}
            description={t(
              "Sewa, beli, atau jadwalkan kalibrasi dengan pengiriman ke seluruh Indonesia.",
              "Rental, purchase and managed calibration options — with courier delivery across Indonesia.",
            )}
          />
          <InquiryForm key={product.slug} product={product} />
        </div>
      </section>

      <CTABanner />
    </>
  );
}
