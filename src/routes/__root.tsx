import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingWhatsApp, MobileStickyCTA } from "@/components/layout/floating-cta";
import { Toaster } from "@/components/ui/sonner";
import { useLanguage } from "@/lib/language-context";
import { img, resolveImg } from "@/lib/assets";
import { products, services, posts, projects, site } from "@/lib/site";
import { LanguageProvider } from "@/lib/language-provider";

function NotFoundComponent() {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow justify-center">Error 404</p>
        <h1 className="mt-3 font-heading text-4xl font-bold text-foreground md:text-5xl">
          {t("Halaman tidak ditemukan", "Page not found")}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {t(
            "Halaman yang Anda cari tidak tersedia atau telah dipindahkan.",
            "The page you're looking for doesn't exist or has been moved.",
          )}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            {t("Kembali ke beranda", "Back to home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useLanguage();
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          {t("Halaman gagal dimuat", "This page didn't load")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            "Terjadi kesalahan. Coba lagi atau kembali ke beranda.",
            "Something went wrong on our end. Try again, or head back home.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            {t("Coba lagi", "Try again")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            {t("Ke beranda", "Go home")}
          </a>
        </div>
      </div>
    </div>
  );
}

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  description: site.description,
  email: site.email,
  telephone: site.phone,
  address: { "@type": "PostalAddress", addressLocality: site.address, addressCountry: "ID" },
  areaServed: "ID",
  sameAs: [],
};

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${site.name} — ${site.tagline}` },
      {
        name: "description",
        content: site.description,
      },
      { name: "author", content: site.name },
      { property: "og:site_name", content: site.name },
      { property: "og:type", content: "website" },
      { property: "og:title", content: `${site.name} — ${site.tagline}` },
      { property: "og:description", content: site.description },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#C62828" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/iconssh.png?v=2", type: "image/png", sizes: "64x64" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(orgJsonLd),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Nested list and detail routes share one canonical URL for the current page.
function PageMetadata() {
  const router = useRouter();
  const { pathname, matches } = useRouterState({
    select: (state) => ({ pathname: state.location.pathname, matches: state.matches }),
  });
  const leaf = matches[matches.length - 1];
  if (!leaf || leaf.status === "notFound" || leaf.globalNotFound || leaf.status === "error")
    return <meta name="robots" content="noindex" />;
  const origin = import.meta.env.VITE_SITE_URL || router.origin;
  const canonical = new URL(pathname.replace(/\/+$/, "") || "/", origin).href;
  const [, section, slug] = pathname.split("/");
  const records = { products, services, projects, blog: posts };
  const photo = Object.hasOwn(records, section)
    ? records[section as keyof typeof records].find((p) => p.slug === slug)?.image
    : undefined;
  const asset = photo ? resolveImg(photo) : img.hero;
  const image = new URL(asset.startsWith("data:") ? img.hero : asset, origin).href;
  const tags = leaf.meta ?? [];
  const title = tags.find((tag) => tag && "title" in tag)?.title ?? site.name;
  const description =
    tags.find((tag) => tag && "name" in tag && tag.name === "description")?.content ??
    site.description;
  return (
    <>
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </>
  );
}

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <PageMetadata />
      </head>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="flex-1 pb-24 md:pb-0">
          <Outlet />
        </main>
        <SiteFooter />
        <FloatingWhatsApp />
        <MobileStickyCTA />
        <Toaster position="top-right" richColors />
      </div>
    </QueryClientProvider>
  );
}
