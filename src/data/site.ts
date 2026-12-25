// ---------------------------------------------------------------------------
// Global site configuration — the single place to change brand-level details.
// ---------------------------------------------------------------------------

/**
 * Pages that open on full-screen artwork running up under the header, which
 * is see-through there until the page is scrolled. "/events" is here for the
 * pets hero (components/events/PetsHero), and the Christmas one before it;
 * take it out when the events page goes back to EventsHero or a plain heading.
 */
export const HERO_PAGES = ["/", "/events"];

export const SITE = {
  name: "Felix Plaza",
  tagline: "Shopping, Dining and Entertainment in Gurugram",
  description: "Shop. Dine. Unwind. It’s All About the Vibe.",
  phone: "+91 93557 78800",
  phoneLink: "+919355778800", // tel: href (digits only, with country code)
  whatsapp: "919355778800", // wa.me path (no +, no spaces)
  email: "info.desk@felixrealty.com",
  address: "NH-48, Sector 82A, Gurugram",
  hours: "11:00 AM to 10:00 PM",
  /** Closing time on its own, for copy like "open till …". Keep in step with `hours`. */
  closes: "10:00 PM",
  mapsUrl: "https://maps.app.goo.gl/4qgFhVqp1fYWG3KQ7",
  /** The in-house store directory on the main site. */
  directoryUrl: "https://felixplaza.com/directory/",

  // For search engines and AI tools (src/lib/seo.ts). Address, pin and hours
  // match the Google Business Profile, checked on Google Maps 12 Oct 2026.
  /** The one address the site lives at: https, no www. */
  url: "https://felixplaza.com",
  postal: {
    street: "NH 48, Sector 82A",
    locality: "Gurugram",
    region: "Haryana",
    postalCode: "122012",
    country: "IN",
  },
  geo: { lat: 28.3831359, lng: 76.966372 },
  /** How the store count is always written: never an exact number. */
  storeCount: "150+",
  /** Opening and closing time, 24 hour, every day of the week. */
  open24: { opens: "11:00", closes: "22:00" },
};

// Builds a WhatsApp deep link, optionally pre-filling the first message.
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

// The Felix Plaza lockup, extracted from the supplied vector artwork.
// Two colourways: brand purple for light surfaces, white for dark ones.
export const BRAND = {
  logo: "/images/logo-felix-plaza.png",
  logoWhite: "/images/logo-felix-plaza-white.png",
  logoWidth: 700,
  logoHeight: 528,
  // The standalone geometric mark, used as an avatar/badge.
  insignia: "/images/insignia-felix.webp",
  insigniaWidth: 256,
  insigniaHeight: 244,
};

export type NavLink = {
  label: string;
  href: string;
  /** Lives on another domain, so it opens in a new tab. */
  external?: boolean;
};

export const NAV_LINKS: NavLink[] = [
  { label: "Shop", href: "/shop" },
  { label: "Dine", href: "/dine" },
  { label: "Entertain", href: "/entertain" },
  { label: "Offers", href: "/offers" },
  { label: "Events", href: "/events" },
  { label: "Plan Your Visit", href: "/plan-your-visit" },
];

// The site sets no cookies of its own, so cookies are covered inside the
// privacy policy rather than on a page of their own.
export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/felixplazaggm/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/felixplazaggm/", icon: "facebook" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/felixrealty/", icon: "linkedin" },
  { label: "YouTube", href: "https://youtube.com/@felixplazagurugram", icon: "youtube" },
] as const;

// Placeholder imagery. Swap these paths (or the files themselves) for real
// photography; per-store logos can point at their own files instead.
export const IMG = {
  hero: "/images/placeholder-hero.svg",
  squareA: "/images/placeholder-square-a.svg",
  squareB: "/images/placeholder-square-b.svg",
  wide: "/images/placeholder-wide.svg",
  banner: "/images/placeholder-banner.svg",
} as const;

export type ImgKey = keyof typeof IMG;

// Hero slider backgrounds: finished artwork, one per slide, in two cuts.
// The word, the rule under it and the chevron motif are part of the image,
// so HeroSlider deliberately draws no heading of its own over the top.
//   HERO_IMG        2560x1440, for desktop and anything held landscape. The
//                   type sits in the left half, so the crop is anchored left.
//   HERO_IMG_PHONE  1080x1920, a separate 9:16 cut made to fill a phone
//                   screen held upright.
export const HERO_IMG = {
  shop: "/images/hero/hero-shop.webp",
  dine: "/images/hero/hero-dine.webp",
  entertain: "/images/hero/hero-entertain.webp",
  unwind: "/images/hero/hero-unwind.webp",
} as const;

export const HERO_IMG_PHONE = {
  shop: "/images/hero/hero-shop-phone.webp",
  dine: "/images/hero/hero-dine-phone.webp",
  entertain: "/images/hero/hero-entertain-phone.webp",
  unwind: "/images/hero/hero-unwind-phone.webp",
} as const;

// Inner-page banners, from Hero Images/Sub Banners: 4:1 artwork in the same
// style as the homepage hero. Each carries its title in the artwork
// (`titled`), so the page draws none of its own and the phone crop is
// anchored left, where the words are. Shop was supplied as a plain
// photograph: it is cut from the bottom of the frame, lightly graded to
// sit with the others and titled in their lettering. Offers is a placeholder
// until its own artwork arrives: the mall atrium from the Shop hero photo,
// titled the same way. Replace the file when the real banner comes.
export const BANNER = {
  shop: { src: "/images/banners/shop.webp", focus: "0% 50%", titled: true },
  dine: { src: "/images/banners/dine.webp", focus: "0% 50%", titled: true },
  entertain: { src: "/images/banners/entertain.webp", focus: "0% 50%", titled: true },
  visit: { src: "/images/banners/plan-your-visit.webp", focus: "0% 50%", titled: true },
  offers: { src: "/images/banners/offers.webp", focus: "0% 50%", titled: true },
} as const;

// Tenant logos (transparent PNG / SVG, displayed contained on a light tile).
// To add a brand: drop the file in public/images/logos and add it here.
export const LOGO = {
  hm: "/images/logos/h-and-m.webp",
  westside: "/images/logos/westside.webp",
  calvinKlein: "/images/logos/calvin-klein.webp",
  marksSpencer: "/images/logos/marks-and-spencer.webp",
  lifestyle: "/images/logos/lifestyle.webp",
  adidas: "/images/logos/adidas.webp",
  tommyHilfiger: "/images/logos/tommy-hilfiger.webp",
  haldirams: "/images/logos/haldirams.webp",
  burgerKing: "/images/logos/burger-king.webp",
  kfc: "/images/logos/kfc.webp",
  tacoBell: "/images/logos/taco-bell.webp",
  cinepolis: "/images/logos/cinepolis.webp",
  funcity: "/images/logos/funcity.webp",
  gameX: "/images/logos/game-x.webp",
} as const;
