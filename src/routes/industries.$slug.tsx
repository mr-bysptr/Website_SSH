import { useLanguage } from "@/lib/language-context";
import { getLocalizedServices, getLocalizedIndustries } from "@/lib/site";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { CTABanner } from "@/components/site/cta-banner";
import { InquiryForm } from "@/components/site/inquiry-form";
import { PageHero, SectionHeading } from "@/components/site/page-hero";
import { img } from "@/lib/assets";
import { industries, site } from "@/lib/site";

export const Route = createFileRoute("/industries/$slug")({
  loader: ({ params }) => {
    const industry = industries.find((i) => i.slug === params.slug);
    if (!industry) throw notFound();
    const { icon: _icon, ...data } = industry;
    return { industry: data };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "Industry not found" }, { name: "robots", content: "noindex" }] };
    const i = loaderData.industry;
    return {
      meta: [
        { title: `${i.name} Safety Services — ${site.name}` },
        { name: "description", content: i.short },
        { property: "og:title", content: `${i.name} — ${site.name}` },
        { property: "og:description", content: i.short },
      ],
    };
  },
  component: IndustryDetail,
  notFoundComponent: function MissingDetail() {
    const { t } = useLanguage();
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-heading text-3xl font-bold">
          {t("Industri tidak ditemukan", "Industry not found")}
        </h1>
        <Link to="/industries" className="mt-4 inline-block text-primary">
          {t("Semua industri", "All industries")}
        </Link>
      </div>
    );
  },
});

function IndustryDetail() {
  const { t, language } = useLanguage();
  const { industry: original } = Route.useLoaderData();
  const industry =
    getLocalizedIndustries(language).find((i) => i.slug === original.slug) ?? original;
  return (
    <>
      <PageHero
        eyebrow={t("Industri", "Industry")}
        title={t(
          `Program keselamatan untuk sektor ${industry.name}`,
          `${industry.name} — safety programs that fit.`,
        )}
        description={industry.short}
        breadcrumbs={[
          { label: t("Industri", "Industries"), to: "/industries" },
          { label: industry.name },
        ]}
        image={img.hero}
      />

      <section className="container-page py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow={t("Tantangan", "Challenges")}
              title={t("Karakteristik sektor ini", "What makes this sector different.")}
            />
            <ul className="mt-6 space-y-3">
              {industry.challenges.map((c: string) => (
                <li
                  key={c}
                  className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm text-foreground/80">{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading
              eyebrow={t("Solusi", "Solutions")}
              title={t("Dukungan kami", "How we support you.")}
            />
            <ul className="mt-6 space-y-3">
              {industry.solutions.map((s: string) => (
                <li
                  key={s}
                  className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm text-foreground/80">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/40 py-16 md:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow={t("Layanan terkait", "Relevant services")}
            title={t("Layanan yang umum di sektor ini", "Common engagements in this sector.")}
            align="center"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {getLocalizedServices(language).map((s) => (
              <Link
                key={s.slug}
                to="/services/$slug"
                params={{ slug: s.slug }}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card transition hover:-translate-y-1 hover:shadow-elevated"
              >
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-base font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.short}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading
            eyebrow={t("Hubungi kami", "Talk to us")}
            title={t(
              `Rencanakan program keselamatan untuk sektor ${industry.name}`,
              `Scope a ${industry.name.toLowerCase()} safety program.`,
            )}
            description={t(
              "Sampaikan lokasi, lingkup pekerjaan, dan jadwal. Kami akan merespons dalam satu hari kerja.",
              "Tell us your site, scope and dates. We'll come back within a working day.",
            )}
          />
          <InquiryForm />
        </div>
      </section>

      <CTABanner />
    </>
  );
}
