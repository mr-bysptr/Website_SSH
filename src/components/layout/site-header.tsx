import { useQuotation } from "@/lib/use-quotation";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X, Phone, Mail, ChevronDown } from "lucide-react";
import { useEffect, useState, useRef, useId } from "react";
import { getLocalizedServices, getLocalizedIndustries, site, buildEmailUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import logoSurya from "@/assets/Logo_Surya.webp";

function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn("flex items-center", className)}
      aria-label={site.name}
    >
      <img src={logoSurya} alt="Surya Segara Logo" className="h-10 w-auto object-contain" />
    </Link>
  );
}

export function SiteHeader() {
  const { t, language } = useLanguage();
  const services = getLocalizedServices(language);
  const industries = getLocalizedIndustries(language);
  const quote = useQuotation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<null | "services" | "industries">(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = useLocation({ select: (location) => location.href });
  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(null);
  }, [href]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1152px)");
    function closeMenus() {
      setMobileOpen(false);
      setMegaOpen(null);
    }
    desktop.addEventListener("change", closeMenus);
    return () => desktop.removeEventListener("change", closeMenus);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div className="hidden bg-secondary text-secondary-foreground md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-4 opacity-90">
            <span>
              {t("Layanan Darurat 24/7 · ", "24/7 emergency response · ")}
              {site.hours}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 hover:text-primary-foreground"
            >
              <Phone className="h-3 w-3" /> {site.phone}
            </a>
            <a
              href={buildEmailUrl()}
              target="_blank"
              rel="noopener"
              className="flex items-start gap-1.5 hover:text-primary-foreground"
            >
              <Mail className="h-3 w-3 mt-0.5" /> {site.email}
            </a>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b border-border/60 bg-surface/95 backdrop-blur transition-shadow",
          scrolled && "shadow-card",
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4 min-[1152px]:h-20 min-[1152px]:gap-6">
          <Logo />

          <nav className="hidden items-center gap-1 min-[1152px]:flex" aria-label="Primary">
            <Link
              to="/"
              className={navLink}
              activeProps={{ className: navLinkActive }}
              activeOptions={{ exact: true }}
            >
              {t("Beranda", "Home")}
            </Link>
            <Link to="/about" className={navLink} activeProps={{ className: navLinkActive }}>
              {t("Tentang Kami", "About")}
            </Link>

            <MegaMenuTrigger
              label={t("Layanan", "Services")}
              open={megaOpen === "services"}
              onOpen={() => setMegaOpen("services")}
              onClose={() => setMegaOpen(null)}
            >
              <MegaGrid
                heading={t("Layanan Keselamatan", "Safety services")}
                description={t(
                  "Tim siaga, pemantauan dan kalibrasi yang siap dimobilisasi di seluruh Indonesia.",
                  "Standby, monitoring and calibration crews mobilised across Indonesia.",
                )}
                items={services.map((s) => ({
                  title: s.title,
                  body: s.short,
                  to: "/services/$slug",
                  params: { slug: s.slug },
                  Icon: s.icon,
                }))}
                footerCta={{
                  label: t("Lihat semua layanan", "View all services"),
                  to: "/services",
                }}
                onNavigate={() => setMegaOpen(null)}
              />
            </MegaMenuTrigger>

            <Link to="/products" className={navLink} activeProps={{ className: navLinkActive }}>
              {t("Produk", "Products")}
            </Link>

            <MegaMenuTrigger
              label={t("Industri", "Industries")}
              open={megaOpen === "industries"}
              onOpen={() => setMegaOpen("industries")}
              onClose={() => setMegaOpen(null)}
            >
              <MegaGrid
                heading={t("Sektor Industri", "Industries we serve")}
                description={t(
                  "Program khusus di tujuh sektor industri berisiko tinggi.",
                  "Specialised programs across seven high-hazard sectors.",
                )}
                items={industries.map((i) => ({
                  title: i.name,
                  body: i.short,
                  to: "/industries/$slug",
                  params: { slug: i.slug },
                  Icon: i.icon,
                }))}
                footerCta={{ label: t("Semua industri", "All industries"), to: "/industries" }}
                onNavigate={() => setMegaOpen(null)}
                cols={2}
              />
            </MegaMenuTrigger>

            <Link to="/projects" className={navLink} activeProps={{ className: navLinkActive }}>
              {t("Proyek", "Projects")}
            </Link>
            <Link to="/blog" className={navLink} activeProps={{ className: navLinkActive }}>
              Blog
            </Link>
            <Link to="/contact" className={navLink} activeProps={{ className: navLinkActive }}>
              {t("Kontak", "Contact")}
            </Link>
          </nav>

          {/* Right Header Section with EN/ID Switcher */}
          <div className="hidden items-center gap-3 min-[1152px]:flex">
            <LanguageSwitcher />
            <a
              href={quote.whatsapp}
              target="_blank"
              rel="noopener"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#25D366] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#25D366]/90"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </a>
            <Link
              to="/contact"
              search={quote.search}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-card transition hover:bg-primary-hover"
            >
              {t("Minta Penawaran", "Request Quotation")}
            </Link>
          </div>

          {/* Mobile Right Section with EN/ID Switcher */}
          <div className="flex items-center gap-2 min-[1152px]:hidden">
            <LanguageSwitcher />
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground"
                aria-label={t("Buka menu", "Open menu")}
              >
                <Menu className="size-5" />
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[60] bg-background" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="fixed inset-0 z-[61] flex flex-col bg-background"
                >
                  <Dialog.Title className="sr-only">
                    {t("Menu navigasi", "Navigation menu")}
                  </Dialog.Title>
                  <div className="container-page flex h-16 shrink-0 items-center justify-between border-b">
                    <Logo onClick={() => setMobileOpen(false)} />
                    <div className="flex items-center gap-2">
                      <LanguageSwitcher />
                      <Dialog.Close
                        aria-label={t("Tutup menu", "Close menu")}
                        className="inline-flex size-10 items-center justify-center rounded-md border"
                      >
                        <X className="size-5" />
                      </Dialog.Close>
                    </div>
                  </div>
                  <MobileNav onClose={() => setMobileOpen(false)} />
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>
    </>
  );
}

const navLink =
  "inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm font-medium text-foreground/80 transition hover:bg-muted hover:text-foreground";
const navLinkActive = "text-foreground bg-muted";

function MegaMenuTrigger({
  label,
  open,
  onOpen,
  onClose,
  children,
}: {
  label: string;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  useEffect(() => {
    if (!open) return;
    function dismiss(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      onClose();
      trigger.current?.focus({ preventScroll: true });
    }
    function outside(e: Event) {
      if (e.target instanceof Node && !trigger.current?.parentElement?.contains(e.target))
        onClose();
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, onClose]);
  return (
    <div
      className="flex h-20 items-center"
      onMouseEnter={onOpen}
      onMouseLeave={(e) => {
        if (!e.currentTarget.contains(document.activeElement)) onClose();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onClose();
      }}
    >
      <button
        type="button"
        className={cn(navLink, open && navLinkActive)}
        ref={trigger}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={(e) => {
          if (open && e.detail === 0) onClose();
          else onOpen();
        }}
      >
        {label}
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute left-1/2 top-full z-40 max-h-[calc(100dvh-8rem)] w-[min(96vw,900px)] -translate-x-1/2 overflow-y-auto pb-4 pt-1"
        >
          <div className="rounded-xl border border-border bg-surface p-6 shadow-elevated">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

function MegaGrid({
  heading,
  description,
  items,
  footerCta,
  onNavigate,
  cols = 3,
}: {
  heading: string;
  description: string;
  items: Array<{
    title: string;
    body: string;
    to: string;
    params?: Record<string, string>;
    Icon: React.ComponentType<{ className?: string }>;
  }>;
  footerCta: { label: string; to: string };
  onNavigate: () => void;
  cols?: 2 | 3;
}) {
  const { t } = useLanguage();
  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h3 className="font-heading text-lg font-bold text-foreground">{heading}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className={cn("grid gap-2", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {items.map((item) => (
          <Link
            key={item.title}
            to={item.to as never}
            params={item.params as never}
            onClick={onNavigate}
            className="group flex items-start gap-3 rounded-lg border border-transparent p-3 transition hover:border-border hover:bg-muted"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <item.Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-foreground">{item.title}</span>
              <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
                {item.body}
              </span>
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          {t("Butuh paket khusus? Hubungi tim kami.", "Need a bespoke package? Talk to our team.")}
        </p>
        <Link
          to={footerCta.to as never}
          onClick={onNavigate}
          className="text-sm font-semibold text-primary hover:text-primary-hover"
        >
          {footerCta.label} →
        </Link>
      </div>
    </div>
  );
}

function MobileNav({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const quote = useQuotation();

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
      <div className="container-page py-6">
        <nav
          className="flex flex-col gap-1 text-base font-medium"
          aria-label={t("Navigasi seluler", "Mobile")}
        >
          {[
            { to: "/", label: t("Beranda", "Home") },
            { to: "/about", label: t("Tentang Kami", "About") },
            { to: "/services", label: t("Layanan", "Services") },
            { to: "/products", label: t("Produk", "Products") },
            { to: "/industries", label: t("Industri", "Industries") },
            { to: "/projects", label: t("Proyek", "Projects") },
            { to: "/certifications", label: t("Sertifikasi", "Certifications") },
            { to: "/blog", label: "Blog" },
            { to: "/faq", label: t("FAQ", "FAQ") },
            { to: "/contact", label: t("Kontak", "Contact") },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to as never}
              onClick={onClose}
              className="rounded-md border border-border bg-surface px-4 py-3 text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            to="/contact"
            search={quote.search}
            onClick={onClose}
            className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-card"
          >
            {t("Minta Penawaran", "Request Quotation")}
          </Link>
          <a
            href={quote.whatsapp}
            onClick={onClose}
            target="_blank"
            rel="noopener"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#25D366] px-5 text-sm font-semibold text-white shadow-sm"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {t("Chat WhatsApp", "Chat on WhatsApp")}
          </a>
        </div>
      </div>
    </div>
  );
}
