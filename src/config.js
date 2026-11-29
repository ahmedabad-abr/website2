// Site-wide settings. SITE_URL can be overridden with a Cloudflare environment variable.
export const SITE = {
  name: 'Ahmedabad Business Review',
  shortName: 'ABR',
  tagline: 'Analysis and ideas on business, entrepreneurship, innovation and leadership.',
  publisher: 'Ahmedabad Centre for Research and Innovation',
  publisherShort: 'ACRI',
  publisherUrl: 'https://acriindia.org',
  url: 'https://theabr.in',
  contactEmail: 'editor@theabr.in',      // TODO: replace with ABR's real editorial inbox
  privacyEmail: '',                      // privacy and grievance contact; defaults to contactEmail
  policyDate: '17 November 2026',        // effective date shown on the privacy policy and terms
  issn: '',                              // e.g. '1234-5678' once the ISSN (online) is allotted
  locale: 'en_IN',
  language: 'en',
  timeZone: 'Asia/Kolkata',
  twitter: '',                           // e.g. '@theabr' if you have one
  sections: ['Business', 'Entrepreneurship', 'Innovation', 'Leadership', 'Policy & Economy'],
  journalAbbrev: 'Ahmedabad Bus. Rev.',  // ISO-4 style abbreviation used in citation metadata
  volumeStartYear: 2026,                 // Volume 1 = 2026, Volume 2 = 2027, ...
  issuesPerYear: 6,                      // bimonthly: No. 1 = Jan–Feb ... No. 6 = Nov–Dec
  cacheSeconds: 300                      // how long public pages are cached at Cloudflare's edge
};

export function siteConfig(env) {
  return {
    ...SITE,
    url: (env && env.SITE_URL ? env.SITE_URL : SITE.url).replace(/\/$/, ''),
    // PDFs are generated with Cloudflare Browser Rendering when its credentials are set.
    pdf: !!(env && env.CF_ACCOUNT_ID && env.CF_API_TOKEN),
    // Cloudflare Turnstile (human check on the newsletter form). The site key is public; the secret is a Secret.
    turnstileKey: (env && env.TURNSTILE_SITE_KEY) || ''
  };
}

export function slugify(s) {
  return String(s || '').toLowerCase().replace(/['’‘]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 80);
}
