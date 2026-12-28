import logo from "@/assets/Logo_Surya.webp";
import { productTerm } from "@/lib/product-id";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2, Printer, MessageSquare } from "lucide-react";

import { CTABanner } from "@/components/site/cta-banner";
import { InquiryForm } from "@/components/site/inquiry-form";
import { PageHero, SectionHeading } from "@/components/site/page-hero";
import { ProductCard } from "@/components/site/product-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { resolveImg } from "@/lib/assets";
import { getLocalizedProducts, gasLabel, products, site, buildWhatsAppUrl } from "@/lib/site";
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
        { title: `${p.brand} ${p.name} — ${site.name}` },
        { name: "description", content: p.short },
        { property: "og:title", content: `${p.brand} ${p.name}` },
        { property: "og:description", content: p.short },
        { property: "og:type", content: "product" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: `${p.brand} ${p.name}`,
            brand: { "@type": "Brand", name: p.brand },
            description: p.short,
            category: p.detectorType,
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
    `Halo ${site.name}, saya ingin meminta penawaran untuk ${product.brand} ${product.name}.`,
    `Hello ${site.name}, I would like a quotation for the ${product.brand} ${product.name}.`,
  );

  return (
    <>
      <article className="product-print hidden">
        <div className="flex items-center justify-between border-b pb-3">
          <img src={logo} alt={site.name} className="h-12" />
          <div className="text-right text-sm">
            {site.name}
            <br />
            {site.phone} · {site.email}
          </div>
        </div>
        <div className="my-4 flex items-center gap-5">
          <img
            src={resolveImg(product.image)}
            alt={product.name}
            className="h-36 w-36 object-contain"
          />
          <div>
            <p>{product.brand}</p>
            <h2 className="text-2xl font-bold">{product.name}</h2>
            <p>{product.short}</p>
          </div>
        </div>
        <h3 className="font-bold">{t("Fitur", "Features")}</h3>
        <ul className="mb-4 list-disc pl-5">
          {product.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <h3 className="font-bold">{t("Spesifikasi", "Specifications")}</h3>
        <dl>
          {product.specs.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[35%_1fr] gap-4 border-b py-2">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </article>
      <PageHero
        eyebrow={product.brand}
        title={product.name}
        description={product.short}
        breadcrumbs={[
          { label: t("Produk", "Products"), to: "/products" },
          { label: `${product.brand} ${product.name}` },
        ]}
      />

      <section className="container-page py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
            <div className="aspect-square overflow-hidden rounded-xl bg-white p-8">
              <img
                src={resolveImg(product.image)}
                alt={`${product.brand} ${product.name}`}
                loading="eager"
                className="h-full w-full object-contain"
              />
            </div>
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
              {product.brand} ·{" "}
              {product.type === "Portable" ? t("Portabel", "Portable") : t("Tetap", "Fixed")} ·{" "}
              {t(productTerm(product.detectorType), product.detectorType)}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground md:text-4xl">
              {product.name}
            </h2>
            <p className="mt-4 text-base text-muted-foreground">{product.short}</p>

            <div className="mt-6 flex flex-wrap gap-3 print:hidden">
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
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-12 items-center gap-2 rounded-md border border-border px-6 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <Printer className="h-4 w-4" /> {t("Cetak Spesifikasi", "Print specifications")}
              </button>
            </div>

            <div className="mt-8 print:hidden">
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
        <section className="border-t border-border bg-muted/40 py-16 print:hidden">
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

      <section className="container-page py-16 md:py-24 print:hidden">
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

      <div className="print:hidden">
        <CTABanner />
      </div>
    </>
  );
}
