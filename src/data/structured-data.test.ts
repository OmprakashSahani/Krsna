import { expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { jsonLdScript, personJsonLd } from "./structured-data";
import { siteUrl } from "./site";

it("describes the person with facts the site already states", () => {
  expect(personJsonLd).toMatchObject({
    "@type": "Person",
    name: "Omprakash Sahani",
    url: siteUrl,
    sameAs: ["https://github.com/OmprakashSahani"],
    homeLocation: { address: { addressLocality: "Kolhapur", addressRegion: "Maharashtra", addressCountry: "IN" } },
  });
  expect(personJsonLd.alumniOf.map(school => school.name)).toEqual(["Sanjay Ghodawat University", "Dr. D. Y. Patil Polytechnic"]);
  expect(jsonLdScript({ text: "</script>" })).not.toContain("<");
});

it("lists the home page, each case study and each post at their canonical addresses", () => {
  const urls = sitemap().map(entry => entry.url);
  expect(urls[0]).toBe(siteUrl);
  // Escaped for XML: a bare "&" would make the whole sitemap invalid.
  expect(urls).toContain(`${siteUrl}/?panel=work&amp;project=lerobot-state-atlas`);
  expect(urls).toContain(`${siteUrl}/?panel=writing&amp;post=measure-search-changes`);
  expect(urls).toHaveLength(1 + 5 + 5);
});
