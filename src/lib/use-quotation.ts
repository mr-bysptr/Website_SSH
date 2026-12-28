import { useLocation } from "@tanstack/react-router";
import { products, site, buildWhatsAppUrl } from "./site";
import { useLanguage } from "./language-context";

export function useQuotation() {
  const { t } = useLanguage();
  const slug = useLocation({
    select: (location) => {
      if (location.pathname === "/contact") return location.search.product;
      if (location.pathname.startsWith("/products/")) return location.pathname.split("/")[2];
    },
  });
  const product = products.find((p) => p.slug === slug);
  const message = product
    ? t(
        `Halo ${site.name}, saya ingin meminta penawaran untuk ${product.brand} ${product.name}.`,
        `Hello ${site.name}, I would like a quotation for the ${product.brand} ${product.name}.`,
      )
    : t(
        "Halo Surya Segara, saya ingin minta penawaran.",
        "Hello Surya Segara, I would like a quotation.",
      );
  return {
    product,
    search: product ? { product: product.slug } : {},
    whatsapp: buildWhatsAppUrl(message),
  };
}
