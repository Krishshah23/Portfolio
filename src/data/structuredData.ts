import { channels, education, experience, profile, SITE_URL } from "./site";

/*
 * Tells search engines who this site is about, so a search for the name can be
 * matched to this person: https://developers.google.com/search/docs/appearance/structured-data/profile-page
 * Everything here is also visible on the page.
 */

const PERSON = `${SITE_URL}/#krish-shah`;
const WEBSITE = `${SITE_URL}/#website`;
const job = experience.find((r) => r.current);

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE,
      url: `${SITE_URL}/`,
      name: profile.name,
      alternateName: ["Krish’s Kitchen", "kreesh.me"],
      inLanguage: "en",
      publisher: { "@id": PERSON },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: `${profile.name}’s portfolio`,
      isPartOf: { "@id": WEBSITE },
      mainEntity: {
        "@type": "Person",
        "@id": PERSON,
        name: profile.name,
        alternateName: "kreesh",
        url: `${SITE_URL}/`,
        description: "Computer Science student and product engineer in Ahmedabad, India.",
        ...(job && { jobTitle: job.title, worksFor: { "@type": "Organization", name: job.org } }),
        affiliation: { "@type": "CollegeOrUniversity", name: education.school },
        homeLocation: { "@type": "Place", name: profile.location },
        knowsAbout: ["Full-stack web development", "Applied machine learning", "Real-time multiplayer apps"],
        sameAs: channels.filter((c) => c.href.startsWith("https://")).map((c) => c.href),
      },
    },
  ],
};

/** Ready to put in a script tag; "<" is escaped so the text can never close it. */
export const structuredData = JSON.stringify(graph).replace(/</g, "\\u003c");
