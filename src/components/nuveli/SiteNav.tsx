import { HomeDnaLink } from "@/components/HomeDnaLink";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { brand } from "@/content/site";
import { getSiteCopy } from "@/content/siteLocalized";
import { localizePath, type Locale } from "@/lib/i18n";

export function SiteNav({ locale = "sl" }: { locale?: Locale }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [showShortcut, setShowShortcut] = useState(false);
  const t = getSiteCopy(locale);
  const prefix = locale === "sl" ? "" : `/${locale}`;
  const links = [
    { label: t.nav.concept, href: "#concept" },
    { label: t.nav.process, href: "#process" },
    { label: t.nav.services, href: "#services" },
    { label: t.nav.projects, href: "#projects" },
    { label: t.nav.contact, href: "#contact" },
    { label: t.nav.content, href: `${prefix}/vsebine` },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // The floating shortcut must not cover the main action or the booking form.
    const hero = document.getElementById("top");
    const contact = document.getElementById("contact");
    let inHero = true;
    let inContact = false;
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) inHero = entry.isIntersecting;
        if (entry.target === contact) inContact = entry.isIntersecting;
      }
      setShowShortcut(!inHero && !inContact);
    });
    if (hero) visibility.observe(hero);
    if (contact) visibility.observe(contact);
    return () => {
      window.removeEventListener("scroll", onScroll);
      visibility.disconnect();
    };
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || open
            ? "border-b border-border bg-background/85 text-foreground backdrop-blur-xl"
            : "border-b border-transparent text-background"
        }`}
      >
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3 md:px-10 lg:py-5">
          <a href="#top" className="flex items-baseline gap-2">
            <span className="font-display text-lg font-medium tracking-[-0.04em]">NUVELI</span>
            <span
              className={`eyebrow ${scrolled || open ? "text-muted-foreground" : "text-background/80"}`}
            >
              Studio
            </span>
          </a>

          <div className="hidden items-center gap-4 lg:flex xl:gap-7">
            {links.map((l) => (
              <a
                key={`${l.href}-${l.label}`}
                href={l.href}
                className={`text-[13px] transition-colors ${
                  scrolled || open
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-background/80 hover:text-background"
                }`}
              >
                {l.label}
              </a>
            ))}
            <div className="flex items-center gap-1 text-[11px]" aria-label={t.nav.language}>
              {(["sl", "hr", "en"] as const).map((target) => {
                const href = localizePath(target);
                return target === locale ? (
                  <span
                    key={target}
                    aria-current="page"
                    className={`rounded-full border px-2.5 py-1.5 font-medium shadow-sm transition-colors ${
                      scrolled || open
                        ? "border-foreground bg-foreground text-background"
                        : "border-background/90 bg-background/95 text-foreground"
                    }`}
                  >
                    {target.toUpperCase()}
                  </span>
                ) : (
                  <a
                    key={target}
                    href={href}
                    hrefLang={target}
                    className={`rounded-full border px-2.5 py-1.5 font-medium shadow-sm backdrop-blur-md transition-colors ${
                      scrolled || open
                        ? "border-border text-foreground hover:border-foreground"
                        : "border-background/80 bg-foreground/70 text-background hover:bg-background hover:text-foreground"
                    }`}
                  >
                    {target.toUpperCase()}
                  </a>
                );
              })}
            </div>
            <HomeDnaLink
              locale={locale}
              pageKey="home"
              placement="home_header"
              className={`rounded-full bg-primary px-5 py-2.5 text-[13px] text-primary-foreground transition-all duration-300 hover:opacity-85 ${
                showShortcut ? "invisible opacity-0" : "opacity-100"
              }`}
            >
              {t.nav.cta}
            </HomeDnaLink>
          </div>

          <button
            aria-label={t.nav.menu}
            onClick={() => setOpen((v) => !v)}
            className="-mr-3 flex size-12 items-center justify-center lg:hidden"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {open && (
          <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-background px-6 pb-8 pt-4 text-foreground lg:hidden">
            {links.map((l) => (
              <a
                key={`${l.href}-${l.label}`}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block py-3 text-lg text-foreground"
              >
                {l.label}
              </a>
            ))}
            <div className="my-4 flex gap-2 text-xs" aria-label={t.nav.language}>
              {(["sl", "hr", "en"] as const).map((target) => {
                const href = localizePath(target);
                return target === locale ? (
                  <span
                    key={target}
                    aria-current="page"
                    className="rounded-full border border-foreground bg-foreground px-3 py-2 text-background"
                  >
                    {target.toUpperCase()}
                  </span>
                ) : (
                  <a
                    key={target}
                    href={href}
                    hrefLang={target}
                    className="rounded-full border border-border px-3 py-2"
                  >
                    {target.toUpperCase()}
                  </a>
                );
              })}
            </div>
            <HomeDnaLink
              locale={locale}
              pageKey="home"
              placement="home_menu"
              onClick={() => setOpen(false)}
              className="mt-4 block rounded-full bg-primary px-5 py-3 text-center text-[15px] text-primary-foreground transition-opacity hover:opacity-85"
            >
              {t.nav.cta}
            </HomeDnaLink>
            <p className="eyebrow mt-6">{brand.email}</p>
          </div>
        )}
      </header>
      <HomeDnaLink
        locale={locale}
        pageKey="home"
        placement="home_sticky"
        className={`fixed bottom-5 left-4 right-4 z-[60] inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-center text-sm font-medium text-primary-foreground shadow-[0_12px_35px_rgba(20,25,21,0.24)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(20,25,21,0.3)] sm:bottom-8 sm:left-auto sm:right-8 sm:min-h-14 sm:px-7 sm:text-base ${
          showShortcut && !open
            ? "translate-y-0 opacity-100"
            : "invisible pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        {t.nav.cta}
        <ArrowUpRight className="shrink-0" size={18} />
      </HomeDnaLink>
    </>
  );
}
