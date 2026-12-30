import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";

import { z } from "zod";

import {
  type Product,
  getLocalizedServices,
  productName,
  buildWhatsAppUrl,
  services,
  site,
} from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().trim().min(2, "Enter your company").max(120),
  role: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email").max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (value) =>
        /^\+?\d+(?:[ -]\d+)*$/.test(value) &&
        /^[0-9]{8,15}$/.test(value.replace(/\D/g, "")) &&
        !/^\+?0+$/.test(value.replace(/[ -]/g, "")) &&
        !value.startsWith("+0"),
      "Enter a valid phone number",
    ),
  service: z.string().min(1, "Select a service"),
  message: z.string().trim().min(10, "Add a short message (min 10 chars)").max(1200),
});

type FormValues = z.infer<typeof schema>;

// Keep drafts in this tab only. Storage can be unavailable in private browsing.
const memoryDrafts = new Map<string, FormValues>();
function loadDraft(key: string) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const draft = z
        .object({
          name: z.string(),
          company: z.string(),
          role: z.string().optional(),
          email: z.string(),
          phone: z.string(),
          service: z.string(),
          message: z.string(),
        })
        .safeParse(JSON.parse(raw));
      if (draft.success) return draft.data;
    }
  } catch {
    /* Use the in-memory copy if session storage is blocked. */
  }
  return memoryDrafts.get(key);
}
function saveDraft(key: string, values?: FormValues) {
  if (values) memoryDrafts.set(key, values);
  else memoryDrafts.delete(key);
  try {
    if (values) sessionStorage.setItem(key, JSON.stringify(values));
    else sessionStorage.removeItem(key);
  } catch {
    /* In-memory drafts still work during client navigation. */
  }
}

export function InquiryForm({
  product,
  defaultService,
  className,
}: {
  product?: Pick<Product, "slug" | "brand" | "name" | "type">;
  defaultService?: string;
  className?: string;
}) {
  const { t, language } = useLanguage();
  const serviceLabels = new Map(getLocalizedServices(language).map((s) => [s.slug, s.title]));
  const [retryUrl, setRetryUrl] = useState("");
  const messages = {
    name: t("Masukkan nama lengkap (2–80 karakter).", "Enter your name (2–80 characters)."),
    company: t(
      "Masukkan nama perusahaan (2–120 karakter).",
      "Enter your company (2–120 characters).",
    ),
    role: t("Maksimal 80 karakter.", "Use at most 80 characters."),
    email: t(
      "Masukkan email yang valid (maksimal 160 karakter).",
      "Enter a valid email (up to 160 characters).",
    ),
    phone: t(
      "Masukkan 8–15 digit nomor telepon, misalnya +62 812 3456 7890.",
      "Enter 8–15 phone digits, e.g. +62 812 3456 7890.",
    ),
    service: t("Pilih layanan.", "Select a service."),
    message: t(
      "Masukkan pesan sepanjang 10–1200 karakter.",
      "Enter a message of 10–1200 characters.",
    ),
  };
  const serviceOptions = [
    ["Breathing Apparatus", t("Alat Bantu Pernapasan", "Breathing Apparatus")],
    ...services.map((s) => [s.title, serviceLabels.get(s.slug) ?? s.title]),
    ["Rental Gas Detector", t("Sewa Detektor Gas", "Rental Gas Detector")],
    ["Retail Gas Detector", t("Jual Detektor Gas", "Retail Gas Detector")],
    ["Other", t("Lainnya", "Other")],
  ];
  const draftKey =
    "ssh:inquiry:v1:" +
    (product
      ? "product:" + product.slug
      : defaultService
        ? "service:" + defaultService
        : "general");
  const productService =
    product?.type === "Breathing Apparatus"
      ? "Breathing Apparatus"
      : product
        ? "Retail Gas Detector"
        : "";
  const empty = useMemo(
    () => ({
      name: "",
      company: "",
      role: "",
      email: "",
      phone: "",
      service: defaultService ?? productService,
      message: "",
    }),
    [defaultService, productService],
  );
  const {
    register,
    reset,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: empty,
  });
  useEffect(() => {
    const draft = loadDraft(draftKey);
    // Older drafts defaulted every product to gas detector sales.
    if (empty.service === "Breathing Apparatus" && draft?.service === "Retail Gas Detector") {
      reset({ ...draft, service: empty.service });
    } else {
      reset(draft ?? empty);
    }
    setRetryUrl("");
    const subscription = watch((values, { name }) => {
      if (!name) return;
      saveDraft(draftKey, { ...empty, ...values });
    });
    return () => subscription.unsubscribe();
  }, [draftKey, empty, reset, watch]);
  function clearDraft() {
    saveDraft(draftKey);
    reset(empty);
    setRetryUrl("");
  }
  function field(name: keyof FormValues) {
    return {
      ...register(name),
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? "f-" + name + "-error" : undefined,
    };
  }

  const onSubmit = (data: FormValues) => {
    const message = [
      `${t("Permintaan penawaran baru", "New quotation request")} — ${site.name}`,
      ``,
      product ? `${t("Produk", "Product")}: ${productName(product)}` : null,
      `${t("Nama", "Name")}: ${data.name}`,
      `${t("Perusahaan", "Company")}: ${data.company}`,
      data.role ? `${t("Jabatan", "Role")}: ${data.role}` : null,
      `Email: ${data.email}`,
      `${t("Telepon", "Phone")}: ${data.phone}`,
      `${t("Layanan", "Service of interest")}: ${serviceOptions.find(([value]) => value === data.service)?.[1] ?? data.service}`,
      ``,
      `${t("Pesan", "Message")}:`,
      data.message,
    ]
      .filter(Boolean)
      .join("\n");

    const url = buildWhatsAppUrl(message);
    setRetryUrl(url);
    window.open(url, "_blank", "noopener");
  };

  return (
    <form
      onChange={() => setRetryUrl("")}
      onSubmit={handleSubmit(onSubmit)}
      className={cn(
        "min-w-0 rounded-2xl border border-border bg-surface p-6 shadow-card md:p-8",
        className,
      )}
      noValidate
    >
      {product && (
        <p className="mb-5 rounded-md bg-muted p-3 text-sm">
          {t("Produk", "Product")} · <strong>{productName(product)}</strong>
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field
          label={t("Nama Lengkap", "Full name")}
          error={errors.name ? messages.name : undefined}
          htmlFor="f-name"
        >
          <Input id="f-name" autoComplete="name" {...field("name")} />
        </Field>
        <Field
          label={t("Nama Perusahaan", "Company")}
          error={errors.company ? messages.company : undefined}
          htmlFor="f-company"
        >
          <Input id="f-company" autoComplete="organization" {...field("company")} />
        </Field>
        <Field
          label={t("Jabatan", "Role")}
          error={errors.role ? messages.role : undefined}
          htmlFor="f-role"
        >
          <Input
            id="f-role"
            placeholder={t("misal: HSE Manager", "e.g. HSE Manager")}
            {...field("role")}
          />
        </Field>
        <Field
          label={t("Email Kerja", "Work email")}
          error={errors.email ? messages.email : undefined}
          htmlFor="f-email"
        >
          <Input id="f-email" type="email" autoComplete="email" {...field("email")} />
        </Field>
        <Field
          label={t("No. HP / WhatsApp", "Phone / WhatsApp")}
          error={errors.phone ? messages.phone : undefined}
          htmlFor="f-phone"
        >
          <Input
            id="f-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+62 …"
            {...field("phone")}
          />
        </Field>
        <Field
          label={t("Layanan yang Dibutuhkan", "Service of interest")}
          error={errors.service ? messages.service : undefined}
          htmlFor="f-service"
        >
          <select
            id="f-service"
            {...field("service")}
            className="flex min-w-0 h-10 w-full items-center rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">{t("Pilih layanan…", "Select a service…")}</option>

            {serviceOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field
        label={t("Bagaimana kami dapat membantu Anda?", "How can we help?")}
        error={errors.message ? messages.message : undefined}
        htmlFor="f-message"
        className="mt-4"
      >
        <Textarea
          id="f-message"
          rows={5}
          placeholder={t(
            "Lokasi situs, ruang lingkup, tanggal, jumlah…",
            "Site location, scope, dates, quantities…",
          )}
          {...field("message")}
        />
      </Field>
      <div className="mt-6 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground">
          {t(
            "Dengan mengirimkan formulir ini, Anda menyetujui untuk dihubungi terkait permintaan Anda.",
            "By submitting you agree to be contacted about your enquiry.",
          )}
        </p>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 gap-2 bg-primary px-6 text-primary-foreground hover:bg-primary-hover"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {t("Lanjut ke WhatsApp", "Continue to WhatsApp")}
        </Button>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>
          {t("Draf disimpan sementara di tab ini.", "Draft saved temporarily in this tab.")}
        </span>
        <button
          type="button"
          className="py-2 font-semibold text-primary underline"
          onClick={clearDraft}
        >
          {t("Hapus draf", "Clear draft")}
        </button>
      </div>
      {retryUrl && (
        <p role="status" className="mt-3 text-sm">
          {t(
            "Tekan Kirim di WhatsApp. Jika WhatsApp tidak terbuka, ",
            "Press Send in WhatsApp. If it did not open, ",
          )}
          <a className="underline" href={retryUrl} target="_blank" rel="noopener noreferrer">
            {t("coba lagi", "try again")}
          </a>
          .
        </p>
      )}
    </form>
  );
}

function Field({
  label,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string;
  error?: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label
        htmlFor={htmlFor}
        className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        {label}
      </Label>
      {children}
      {error && (
        <p id={htmlFor + "-error"} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
