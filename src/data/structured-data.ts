import { profileEducation, profileLocation } from "./profile";
import { siteDescription, siteName, siteUrl } from "./site";

// Who this site is about, for search engines (schema.org Person). Every value is already on the site.
export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteName,
  url: siteUrl,
  image: `${siteUrl}/images/about/omprakash-r-sahani.png`,
  jobTitle: "Software Engineer, ML Systems",
  description: siteDescription,
  email: "mailto:Omprakash.Sahani1206@gmail.com",
  sameAs: ["https://github.com/OmprakashSahani"],
  homeLocation: {
    "@type": "Place",
    address: { "@type": "PostalAddress", addressLocality: profileLocation.city, addressRegion: profileLocation.region, addressCountry: profileLocation.countryCode },
  },
  alumniOf: profileEducation.map(item => ({ "@type": item.kind, name: item.school })),
  knowsAbout: ["Robot-learning data tools", "Search and AI evaluation", "Retrieval evaluation", "Robotics kinematics", "Gaussian Splatting", "Benchmarking"],
};

// Safe inside a <script> tag: no "<" can close it early.
export function jsonLdScript(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
