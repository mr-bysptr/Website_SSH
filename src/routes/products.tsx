import { Outlet, useChildMatches, createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";

import { CTABanner } from "@/components/site/cta-banner";
import { PageHero } from "@/components/site/page-hero";
import { ProductCard } from "@/components/site/product-card";
import { img } from "@/lib/assets";
import { products, site, getLocalizedProducts, gasLabel } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

const productTypes = Array.from(new Set(products.map((p) => p.type)));
type CatalogSearch = { brand?: string; type?: string; gas?: string; q?: string };
const validOption = (value: unknown, options: string[]) =>
  typeof value === "string" && options.includes(value) ? value : undefined;
export const Route = createFileRoute("/products")({
  validateSearch: (input: Record<string, unknown>): CatalogSearch => ({
    brand:
      input.type === "Breathing Apparatus"
        ? undefined
        : validOption(input.brand, products.map((p) => p.brand).filter(Boolean)),
    type: validOption(input.type, productTypes),
    gas:
      input.type === "Breathing Apparatus"
        ? undefined
        : validOption(
            input.gas,
            products.flatMap((p) => p.gases),
          ),
    q:
      typeof input.q === "string" || typeof input.q === "number"
        ? String(input.q).slice(0, 80)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: `Gas Detectors & Breathing Apparatus — ${site.name}` },
      {
        name: "description",
        content:
          "Explore portable and fixed gas detectors and breathing apparatus including EEBA, SCBA and ARAP.",
      },
      { property: "og:title", content: `Products — ${site.name}` },
    ],
  }),
  component: function ListOrDetail() {
    return useChildMatches().length ? <Outlet /> : <ProductsIndex />;
  },
});

function ProductsIndex() {
  const { t, language } = useLanguage();
  const localizedProducts = useMemo(() => getLocalizedProducts(language), [language]);
  const navigate = Route.useNavigate();
  const { brand = "All", type = "All", gas = "All", q = "" } = Route.useSearch();
  function setFilter(key: keyof CatalogSearch, value: string) {
    void navigate({
      search: (previous) => ({
        ...previous,
        ...(key === "type" && value === "Breathing Apparatus"
          ? { brand: undefined, gas: undefined }
          : {}),
        [key]: !value || (key !== "q" && value === "All") ? undefined : value,
      }),
      replace: true,
      resetScroll: false,
    });
  }
  const normalize = (text: string) => text.toLowerCase().replace(/[\s-]/g, "");
  const query = normalize(q);
  const brands = useMemo(
    () => ["All", ...Array.from(new Set(localizedProducts.map((p) => p.brand).filter(Boolean)))],
    [localizedProducts],
  );
  const types = ["All", ...productTypes];
  const gases = useMemo(
    () => ["All", ...Array.from(new Set(localizedProducts.flatMap((p) => p.gases)))],
    [localizedProducts],
  );

  const filtered = useMemo(
    () =>
      localizedProducts.filter(
        (p) =>
          normalize(
            p.brand +
              p.name +
              p.type +
              (p.type === "Breathing Apparatus" ? "alat bantu pernapasan" : ""),
          ).includes(query) &&
          (brand === "All" || p.brand === brand) &&
          (type === "All" || p.type === type) &&
          (gas === "All" || p.gases.includes(gas)),
      ),
    [brand, type, gas, localizedProducts, query],
  );

  return (
    <>
      <PageHero
        eyebrow={t("Produk", "Products")}
        title={t(
          "Detektor gas dan alat bantu pernapasan.",
          "Gas detectors and breathing apparatus.",
        )}
        description={t(
          "Jelajahi detektor gas portabel dan tetap serta alat bantu pernapasan EEBA, SCBA, dan ARAP.",
          "Explore portable and fixed gas detectors alongside EEBA, SCBA and ARAP breathing apparatus.",
        )}
        breadcrumbs={[{ label: t("Produk", "Products") }]}
        image={img.calibrationLab}
      />
      <section className="container-page py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="min-w-0 space-y-6">
            <label className="block text-sm font-semibold">
              {t("Cari produk", "Search products")}
              <input
                type="search"
                value={q}
                maxLength={80}
                onChange={(e) => setFilter("q", e.target.value)}
                placeholder={t("Merek atau model", "Brand or model")}
                className="mt-2 block w-full rounded-md border bg-surface p-2 font-normal"
              />
            </label>
            {type !== "Breathing Apparatus" && (
              <FilterGroup
                label={t("Merek", "Brand")}
                options={brands}
                value={brand}
                onChange={(v) => setFilter("brand", v)}
              />
            )}
            <FilterGroup
              label={t("Tipe", "Type")}
              options={types}
              value={type}
              onChange={(v) => setFilter("type", v)}
            />
            {type !== "Breathing Apparatus" && (
              <label className="block text-sm font-semibold">
                {t("Jenis gas atau fungsi", "Gas or function")}
                <select
                  className="mt-2 block w-full rounded-md border bg-surface p-2 font-normal"
                  value={gas}
                  onChange={(e) => setFilter("gas", e.target.value)}
                >
                  {gases.map((g) => (
                    <option key={g} value={g}>
                      {g === "All" ? t("Semua", "All") : gasLabel(g, language)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className="text-sm font-semibold text-primary underline disabled:opacity-50"
              disabled={!q && brand === "All" && type === "All" && gas === "All"}
              onClick={() => navigate({ search: {}, replace: true, resetScroll: false })}
            >
              {t("Atur ulang filter", "Reset filters")}
            </button>
          </aside>
          <div>
            <p role="status" className="mb-4 text-sm text-muted-foreground">
              {t("Menampilkan", "Showing")}{" "}
              <span className="font-semibold text-foreground">{filtered.length}</span>{" "}
              {t("dari", "of")} {products.length} {t("produk", "products")}
            </p>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                {t(
                  "Tidak ada produk yang cocok dengan filter tersebut. Coba perluas pilihan Anda.",
                  "No products match those filters. Try widening the selection.",
                )}
              </p>
            )}
          </div>
        </div>
      </section>
      <CTABanner
        title={t(
          "Membutuhkan sesuatu yang tidak ada di katalog?",
          "Need something not in the catalogue?",
        )}
        description={t(
          "Kami memasok portofolio deteksi penuh dari setiap OEM terkemuka. Beritahu kami jenis gas, lingkungan, dan jumlah yang Anda butuhkan.",
          "We supply full detection portfolios from every major OEM. Tell us the gas, environment and quantity and we'll come back with options.",
        )}
        primaryLabel={t("Minta katalog lengkap", "Ask for a full catalogue")}
      />
    </>
  );
}

function FilterGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const { t } = useLanguage();

  return (
    <div>
      <p className="mb-3 font-heading text-xs font-bold uppercase tracking-[0.16em] text-primary">
        {label}
      </p>
      <div className="flex flex-wrap gap-2 lg:flex-col">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={cn(
              "inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium transition lg:justify-start lg:rounded-md",
              value === o
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground/70 hover:border-foreground/30",
            )}
          >
            {o === "All"
              ? t("Semua", "All")
              : o === "Portable"
                ? t("Portabel", "Portable")
                : o === "Fixed"
                  ? t("Tetap", "Fixed")
                  : o}
          </button>
        ))}
      </div>
    </div>
  );
}
