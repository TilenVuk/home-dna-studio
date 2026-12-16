import { createFileRoute } from "@tanstack/react-router";
import { HomeDnaEntry } from "@/components/home-dna/HomeDnaEntry";

const title = "Brezplačna ocena stroškov notranje opreme | Home DNA™";
const socialTitle = "Koliko bo stala oprema vašega doma? | Nuveli Studio";
const description =
  "V 5–15 minutah ocenite stroške opreme izbranih prostorov. Po e-pošti prejmete brezplačno poročilo PDF z okvirnim razponom cen in priporočili za vaš dom.";
const canonicalUrl = "https://nuvelistudio.com/home-dna";

export const Route = createFileRoute("/home-dna")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: socialTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: canonicalUrl },
      { rel: "alternate", hrefLang: "sl", href: canonicalUrl },
      { rel: "alternate", hrefLang: "hr", href: "https://nuvelistudio.com/hr/home-dna" },
      { rel: "alternate", hrefLang: "en", href: "https://nuvelistudio.com/en/home-dna" },
      { rel: "alternate", hrefLang: "x-default", href: canonicalUrl },
    ],
  }),
  component: HomeDnaPage,
});

function HomeDnaPage() {
  return <HomeDnaEntry locale="sl" />;
}
