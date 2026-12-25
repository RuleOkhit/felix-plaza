// ---------------------------------------------------------------------------
// EVENTS
//
// One entry per event. The events page groups them by month and every entry
// gets its own page at /events/<slug>.
//
// Artwork: each event can have a tall creative (portrait, usually 9:16) and a
// wide one (landscape, usually 16:9). Drop the files in
// public/images/events/<slug>/ and list them below with their pixel size;
// cards and frames take their shape from the real proportions, so a 3:4
// poster or an extra wide banner is shown whole rather than squeezed.
// Anything left out is drawn as a placeholder poster in the event's colours.
// `video` plays at the top of the event page; `gallery` is the photo spread
// under the text. `galleryPlaceholders` holds slots open for photos to come.
//
// The featured event (FEATURED_EVENT_SLUG) opens the events page full screen;
// its `opener` picks the loading animation for that.
// ---------------------------------------------------------------------------

export type EventTheme = {
  /** Gradient used for placeholder artwork and accents */
  from: string;
  to: string;
};

export type EventFact = { label: string; value: string };

/** An image file and its size in pixels. */
export type Art = { src: string; width: number; height: number };

export type FelixEvent = {
  slug: string;
  title: string;
  /** Second line under the title, where the event has one */
  subtitle?: string;
  /** "2026-09" style, or null while the dates are still to be announced */
  month: string | null;
  /** How the date reads on cards and on the event page */
  when: string;
  /**
   * Exact dates for search engines ("2026-10-02", or with a time,
   * "2026-10-02T11:00+05:30"). Left out while the dates are not confirmed;
   * such events are simply not described to search engines as events.
   */
  dates?: { start: string; end?: string };
  /** One line for the cards */
  summary: string;
  /** Paragraphs for the event page */
  description: string[];
  facts: EventFact[];
  theme: EventTheme;
  poster: { portrait?: Art; landscape?: Art };
  video?: string;
  gallery?: Art[];
  /** Empty photo slots to show until the photos arrive */
  galleryPlaceholders?: number;
  /** Whether the placeholder artwork should include a 16:9 version */
  placeholderLandscape?: boolean;
  /**
   * The loading animation when this is the featured event: Naruto's swirl
   * (the default), dandiya sticks striking in rhythm for a festive one, a
   * gem drawing itself in gold for a jewellery one, Coffee Fest's latte, or
   * the Christmas and pets scenes (each made for its own creative alone, with
   * a hero of its own: components/events/ChristmasHero and PetsHero).
   */
  opener?: "swirl" | "dandiya" | "jewel" | "coffee" | "christmas" | "pets";
  /** Show the tall poster on the events listing even on desktop (for very wide creatives) */
  card?: "portrait";
};

const WHERE: EventFact = { label: "Where", value: "Felix Plaza, Sector 82A, Gurugram" };

export const EVENTS: FelixEvent[] = [
  {
    slug: "furry-friends",
    title: "Christmas Party With Furry Friends",
    subtitle: "Your Plus-One Has Got Four Paws",
    month: "2026-12",
    when: "27 December 2026",
    dates: { start: "2026-12-27T12:00+05:30", end: "2026-12-27T16:00+05:30" },
    summary: "Pet parents, your Christmas plans just got pawsome!",
    description: [
      "Your furry babies deserve the festive fun too. Bring them along to Felix Plaza and enjoy free pet goodies and grooming worth ₹2,000, with parking on us.",
      "There are merry rides, exciting activities, Christmas treats and festive stalls to enjoy together. Yes, your plus-one gets all the perks this time.",
    ],
    facts: [
      { label: "When", value: "Sunday, 27 December 2026, 12 PM to 4 PM" },
      { label: "Where", value: "Front Lawn, Felix Plaza, Sector 82A, Gurugram" },
      { label: "Free for your pet", value: "Pet goodies and grooming worth ₹2,000" },
      { label: "Parking", value: "On us" },
      { label: "Highlights", value: "Merry rides, exciting activities, Christmas treats, festive stalls" },
    ],
    theme: { from: "#1f8f57", to: "#b80f0b" },
    poster: {
      portrait: { src: "/images/events/furry-friends/portrait.webp", width: 1080, height: 1920 },
      landscape: { src: "/images/events/furry-friends/landscape.webp", width: 1920, height: 1080 },
    },
    opener: "pets",
  },
  {
    slug: "paris-lights-christmas-nights",
    title: "Paris Lights & Christmas Nights",
    month: "2026-12",
    when: "12–31 December 2026",
    dates: { start: "2026-12-12", end: "2026-12-31" },
    summary: "Paris called. Santa answered. And Christmas took over Felix Plaza!",
    description: [
      "A glowing Eiffel Tower wrapped in garlands lit up the atrium this Christmas, with a little Paris café, Santa, and plenty of spots for a photo.",
      "The festive nights brought performances under the tower, a giant Christmas tree outdoors, and a Christmas market on the lawn.",
    ],
    facts: [
      { label: "When", value: "12–31 December 2026" },
      WHERE,
      { label: "Highlights", value: "Eiffel Tower and Paris café, Santa, live performances, Christmas tree, Christmas market" },
    ],
    theme: { from: "#e8b54a", to: "#a3181c" },
    poster: {
      portrait: { src: "/images/events/paris-christmas/portrait.webp", width: 810, height: 1440 },
      landscape: { src: "/images/events/paris-christmas/landscape.webp", width: 2430, height: 1080 },
    },
    opener: "christmas",
    gallery: [
      { src: "/images/events/paris-christmas/photo-1.webp", width: 1600, height: 1067 },
      { src: "/images/events/paris-christmas/photo-2.webp", width: 1067, height: 1600 },
      { src: "/images/events/paris-christmas/photo-3.webp", width: 1067, height: 1600 },
      { src: "/images/events/paris-christmas/photo-4.webp", width: 1600, height: 900 },
      { src: "/images/events/paris-christmas/photo-5.webp", width: 1067, height: 1600 },
      { src: "/images/events/paris-christmas/photo-6.webp", width: 1067, height: 1600 },
      { src: "/images/events/paris-christmas/photo-7.webp", width: 1600, height: 900 },
      { src: "/images/events/paris-christmas/photo-8.webp", width: 1200, height: 1600 },
    ],
  },
  {
    slug: "coffee-fest",
    title: "Coffee Fest",
    subtitle: "Coffee Lover's Paradise",
    month: "2026-11",
    when: "27–29 November 2026",
    dates: { start: "2026-11-27", end: "2026-11-29" },
    summary: "Three days of good coffee and good company at Felix Plaza.",
    description: [
      "Coffee Fest brought coffee lovers together at Felix Plaza for three days of fresh brews, workshops, live music and creative corners.",
      "Visitors explored The Great Indian Brew stalls, picked up a cup with friends, and sat down to paint little canvases of their own.",
    ],
    facts: [
      { label: "When", value: "27–29 November 2026" },
      WHERE,
      { label: "Highlights", value: "Coffee stalls and tastings, workshops, painting, live music, photo booth" },
    ],
    theme: { from: "#c98a4b", to: "#3a1e12" },
    poster: {
      portrait: { src: "/images/events/coffee-fest/portrait.webp", width: 1080, height: 1920 },
      landscape: { src: "/images/events/coffee-fest/landscape.webp", width: 2160, height: 960 },
    },
    opener: "coffee",
    card: "portrait",
    gallery: [
      { src: "/images/events/coffee-fest/photo-1.webp", width: 1600, height: 1340 },
      { src: "/images/events/coffee-fest/photo-2.webp", width: 1201, height: 1600 },
      { src: "/images/events/coffee-fest/photo-3.webp", width: 1600, height: 1395 },
      { src: "/images/events/coffee-fest/photo-4.webp", width: 1600, height: 1199 },
      { src: "/images/events/coffee-fest/photo-5.webp", width: 1377, height: 1600 },
    ],
  },
  {
    slug: "meet-the-masters",
    title: "Meet The Masters",
    subtitle: "The Greatest Artists",
    month: "2026-11",
    when: "14 November 2026",
    dates: { start: "2026-11-14" },
    summary: "Little hands, big ideas and creativity without limits.",
    description: [
      "This Children's Day, young artists at Felix Plaza took inspiration from the great masters and turned their imagination into something of their own.",
      "Children painted, sketched and decorated their own pieces, from a giant sculpted head to canvases, sketchbooks and boats, because every little artist deserves a big canvas.",
    ],
    facts: [
      { label: "When", value: "14 November 2026, Children's Day" },
      WHERE,
    ],
    theme: { from: "#ffd23f", to: "#ff3d8b" },
    poster: {
      portrait: { src: "/images/events/meet-the-masters/cover.webp", width: 1080, height: 1440 },
    },
    gallery: [
      { src: "/images/events/meet-the-masters/photo-1.webp", width: 1200, height: 1600 },
      { src: "/images/events/meet-the-masters/photo-2.webp", width: 1200, height: 1600 },
      { src: "/images/events/meet-the-masters/photo-3.webp", width: 1200, height: 1600 },
      { src: "/images/events/meet-the-masters/photo-4.webp", width: 720, height: 1280 },
      { src: "/images/events/meet-the-masters/photo-5.webp", width: 1200, height: 1600 },
      { src: "/images/events/meet-the-masters/photo-6.webp", width: 899, height: 1599 },
    ],
  },
  {
    slug: "spooky-town",
    title: "Spooky Town",
    subtitle: "Halloween at Felix Plaza",
    month: "2026-10",
    when: "31 October & 1 November 2026",
    dates: { start: "2026-10-31", end: "2026-11-01" },
    summary: "Gurugram came out for a little spooky fun.",
    description: [
      "From haunted sights and thrilling experiences to a Halloween cosplay competition, Spooky Town gave everyone plenty to scream, smile and click about.",
      "Families and friends dressed up, met the masked characters around the mall, and made this Halloween one to remember.",
    ],
    facts: [
      { label: "When", value: "31 October & 1 November 2026" },
      WHERE,
      { label: "Highlights", value: "Haunted sights, Halloween cosplay competition" },
    ],
    theme: { from: "#ff7a1a", to: "#2a0d0d" },
    poster: {
      portrait: { src: "/images/events/spooky-town/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/spooky-town/photo-1.webp", width: 960, height: 1280 },
      { src: "/images/events/spooky-town/photo-2.webp", width: 1200, height: 1600 },
      { src: "/images/events/spooky-town/photo-3.webp", width: 918, height: 1600 },
      { src: "/images/events/spooky-town/photo-4.webp", width: 960, height: 1280 },
      { src: "/images/events/spooky-town/photo-5.webp", width: 960, height: 1280 },
    ],
  },
  {
    slug: "jewel-fest",
    title: "The Jewel Fest",
    subtitle: "Where Elegance Meets Exclusivity",
    month: "2026-10",
    when: "24 & 25 October 2026",
    dates: { start: "2026-10-24", end: "2026-10-25" },
    summary: "Top jewellery brands, one exclusive destination, and a piece that felt like you.",
    description: [
      "For two days, Felix Plaza brought together six jewellery brands under one roof: Pushpanjali Jewels, Limelight, Palmonas, GIVA, BlueStone and Ethera.",
      "Visitors browsed fine gold, diamonds and lab grown pieces side by side, collected a seal from each brand in their Jewel Fest booklet, and stayed for conversations and live music on the stage.",
    ],
    facts: [
      { label: "When", value: "24 & 25 October 2026" },
      WHERE,
      { label: "Featuring", value: "Pushpanjali Jewels, Limelight, Palmonas, GIVA, BlueStone and Ethera" },
      { label: "Highlights", value: "Six brand seals to collect, talks and live music" },
    ],
    theme: { from: "#e6c37a", to: "#0b4a66" },
    poster: {
      portrait: { src: "/images/events/jewel-fest/portrait.webp", width: 1080, height: 1920 },
      landscape: { src: "/images/events/jewel-fest/landscape.webp", width: 1920, height: 1080 },
    },
    opener: "jewel",
    gallery: [
      { src: "/images/events/jewel-fest/photo-1.webp", width: 1600, height: 1067 },
      { src: "/images/events/jewel-fest/photo-2.webp", width: 1067, height: 1600 },
      { src: "/images/events/jewel-fest/photo-3.webp", width: 1600, height: 1067 },
      { src: "/images/events/jewel-fest/photo-4.webp", width: 900, height: 1600 },
      { src: "/images/events/jewel-fest/photo-5.webp", width: 1600, height: 1067 },
      { src: "/images/events/jewel-fest/photo-6.webp", width: 900, height: 1600 },
      { src: "/images/events/jewel-fest/photo-7.webp", width: 1067, height: 1600 },
    ],
  },
  {
    slug: "nav-utsav",
    title: "Nav-Utsav",
    subtitle: "Gurugram's Biggest Dandiya Festival",
    month: "2026-10",
    when: "17 October 2026",
    dates: { start: "2026-10-17T18:00+05:30", end: "2026-10-17T22:00+05:30" },
    summary: "Gurugram went Dandiya at Felix Plaza.",
    description: [
      "Nav-Utsav brought the festive spirit of Navratri to Felix Plaza, from a Dandiya night to flea market finds, delicious food and endless fun.",
      "Dandiya gangs from across Gurugram filled the outdoor garden and danced until the last song.",
    ],
    facts: [
      { label: "When", value: "17 October 2026, 6 PM to 10 PM" },
      WHERE,
      { label: "Highlights", value: "Dandiya, flea market, food and fun" },
    ],
    theme: { from: "#f2a516", to: "#9b1c1c" },
    poster: {
      portrait: { src: "/images/events/nav-utsav/portrait.webp", width: 810, height: 1440 },
      landscape: { src: "/images/events/nav-utsav/landscape.webp", width: 2160, height: 960 },
    },
    gallery: [
      { src: "/images/events/nav-utsav/photo-1.webp", width: 1600, height: 1067 },
      { src: "/images/events/nav-utsav/photo-2.webp", width: 1600, height: 900 },
      { src: "/images/events/nav-utsav/photo-3.webp", width: 1600, height: 1067 },
      { src: "/images/events/nav-utsav/photo-4.webp", width: 896, height: 1600 },
      { src: "/images/events/nav-utsav/photo-5.webp", width: 1600, height: 900 },
      { src: "/images/events/nav-utsav/photo-6.webp", width: 1600, height: 900 },
    ],
  },
  {
    slug: "robo-arena",
    title: "Robo Arena",
    subtitle: "Drive. Compete. Conquer.",
    month: "2026-10",
    when: "2–4 October 2026",
    dates: { start: "2026-10-02T11:00+05:30", end: "2026-10-04T20:00+05:30" },
    summary: "The bots were ready, the arena was waiting, and visitors took the controls.",
    description: [
      "For three days, Felix Plaza had an arena full of real robots and an open invitation to anyone who thought they had what it takes.",
      "Young drivers took the controls, steered their bots around the arena and competed to come out on top.",
    ],
    facts: [
      { label: "When", value: "2–4 October 2026, 11 AM to 8 PM" },
      WHERE,
    ],
    theme: { from: "#ff3d8b", to: "#2b2470" },
    poster: {
      portrait: { src: "/images/events/robo-arena/cover.webp", width: 1080, height: 1920 },
    },
    gallery: [
      { src: "/images/events/robo-arena/photo-1.webp", width: 1200, height: 1600 },
      { src: "/images/events/robo-arena/photo-2.webp", width: 1600, height: 1200 },
      { src: "/images/events/robo-arena/photo-3.webp", width: 1200, height: 1600 },
      { src: "/images/events/robo-arena/photo-4.webp", width: 1200, height: 1600 },
      { src: "/images/events/robo-arena/photo-5.webp", width: 1200, height: 1600 },
      { src: "/images/events/robo-arena/photo-6.webp", width: 1200, height: 1600 },
    ],
  },
  {
    slug: "naruto",
    title: "Naruto Meet & Greet",
    subtitle: "The Ultimate Shinobi Experience",
    month: "2026-09",
    when: "25–27 September 2026",
    dates: { start: "2026-09-25T13:00+05:30", end: "2026-09-27T20:00+05:30" },
    summary: "Three days of workshops, games, self defence and challenges for young shinobi.",
    description: [
      "Felix Plaza presented The Ultimate Shinobi Experience, a Naruto meet and greet in association with Crunchyroll and Sony YAY!.",
      "Across the three days, young fans and their families met Naruto and took on workshops, fun games, self defence sessions and exciting challenges.",
    ],
    facts: [
      { label: "When", value: "25–27 September 2026, 1 PM to 8 PM" },
      WHERE,
      { label: "Presented with", value: "Crunchyroll and Sony YAY!" },
      { label: "Highlights", value: "Workshops, fun games, self defence, exciting challenges" },
    ],
    theme: { from: "#ff7a1a", to: "#d91e3c" },
    poster: {
      portrait: { src: "/images/events/naruto/portrait.webp", width: 1080, height: 1920 },
      landscape: { src: "/images/events/naruto/landscape.webp", width: 1920, height: 1080 },
    },
    gallery: [
      { src: "/images/events/naruto/photo-1.webp", width: 1148, height: 1600 },
      { src: "/images/events/naruto/photo-2.webp", width: 1600, height: 1067 },
      { src: "/images/events/naruto/photo-3.webp", width: 1600, height: 1067 },
      { src: "/images/events/naruto/photo-4.webp", width: 1600, height: 1067 },
      { src: "/images/events/naruto/photo-5.webp", width: 1067, height: 1600 },
      { src: "/images/events/naruto/photo-6.webp", width: 1067, height: 1600 },
    ],
  },
  {
    slug: "bhajan-jamming",
    title: "Raas Rhythm",
    subtitle: "A Celebration Of Music & Bhakti",
    month: "2026-09",
    when: "5 September 2026",
    dates: { start: "2026-09-05" },
    summary: "Some evenings are meant to be heard. Some are meant to be felt.",
    description: [
      "Raas Rhythm brought music and bhakti together for an evening of soulful melodies, positive energy and moments of connection.",
      "Come for the music. Stay for the feeling.",
    ],
    facts: [
      { label: "When", value: "5 September 2026" },
      WHERE,
    ],
    theme: { from: "#d4b872", to: "#2c5738" },
    poster: {
      portrait: { src: "/images/events/bhajan-jamming/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/bhajan-jamming/photo-1.webp", width: 1200, height: 1600 },
      { src: "/images/events/bhajan-jamming/photo-2.webp", width: 1200, height: 1600 },
      { src: "/images/events/bhajan-jamming/photo-3.webp", width: 1200, height: 1600 },
      { src: "/images/events/bhajan-jamming/photo-4.webp", width: 1600, height: 1067 },
      { src: "/images/events/bhajan-jamming/photo-5.webp", width: 1600, height: 1067 },
      { src: "/images/events/bhajan-jamming/photo-6.webp", width: 1600, height: 1067 },
      { src: "/images/events/bhajan-jamming/photo-7.webp", width: 1600, height: 1067 },
    ],
  },
  {
    slug: "family-run-club",
    title: "Family Run Club",
    subtitle: "Lace Up, Together",
    month: "2026-08",
    when: "30 August 2026",
    dates: { start: "2026-08-30" },
    summary: "Some Sundays are for brunch. Some are for passing the baton.",
    description: [
      "The Felix Plaza Family Run brought families and friends together for a fun filled Sunday of teamwork, movement and friendly competition.",
      "Participants picked their teams, took on the relay and made the morning one to remember.",
    ],
    facts: [
      { label: "When", value: "30 August 2026" },
      WHERE,
    ],
    theme: { from: "#cdf24a", to: "#3f8f2c" },
    poster: {
      portrait: { src: "/images/events/family-run-club/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/family-run-club/photo-1.webp", width: 1067, height: 1600 },
      { src: "/images/events/family-run-club/photo-2.webp", width: 1600, height: 1067 },
      { src: "/images/events/family-run-club/photo-3.webp", width: 1600, height: 1067 },
      { src: "/images/events/family-run-club/photo-4.webp", width: 1067, height: 1600 },
      { src: "/images/events/family-run-club/photo-5.webp", width: 1600, height: 1067 },
      { src: "/images/events/family-run-club/photo-6.webp", width: 1600, height: 1067 },
    ],
  },
  {
    slug: "feathers-of-freedom",
    title: "Feathers Of Freedom",
    subtitle: "Every Feather Tells A Story",
    month: "2026-08",
    when: "August 2026",
    summary: "Every feather tells a story. Every colour reflects the spirit of our nation.",
    description: [
      "Feathers of Freedom celebrated India's pride, culture and togetherness through experiences inspired by the spirit of the nation.",
      "A celebration of colours, stories and moments that brought the spirit of India to life.",
    ],
    facts: [
      { label: "When", value: "August 2026" },
      { label: "Highlights", value: "Kids activity zone" },
      WHERE,
    ],
    theme: { from: "#f4801f", to: "#1a8a46" },
    poster: {
      portrait: { src: "/images/events/feathers-of-freedom/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/feathers-of-freedom/photo-1.webp", width: 1201, height: 1600 },
      { src: "/images/events/feathers-of-freedom/photo-2.webp", width: 1600, height: 1067 },
      { src: "/images/events/feathers-of-freedom/photo-3.webp", width: 1600, height: 1067 },
    ],
  },
  {
    slug: "yog-mahotsav",
    title: "YOG Mahotsav",
    subtitle: "Pause. Breathe. Reconnect.",
    month: "2026-06",
    when: "20 June 2026",
    dates: { start: "2026-06-20" },
    summary: "A day of movement, mindfulness and positive energy.",
    description: [
      "On Yoga Day, Felix Plaza hosted an experience dedicated to health, harmony and holistic well being.",
      "A refreshing celebration of yoga, mindfulness and wellness, bringing people together to pause, reconnect and embrace a healthier way of living.",
    ],
    facts: [
      { label: "When", value: "20 June 2026" },
      WHERE,
    ],
    theme: { from: "#8a6fe0", to: "#4b3aa8" },
    poster: {
      portrait: { src: "/images/events/yog-mahotsav/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/yog-mahotsav/photo-1.webp", width: 669, height: 1600 },
      { src: "/images/events/yog-mahotsav/photo-2.webp", width: 1200, height: 1600 },
      { src: "/images/events/yog-mahotsav/photo-3.webp", width: 1600, height: 900 },
    ],
  },
  {
    slug: "mango-fest",
    title: "Mango Fest",
    subtitle: "Flavours Of Summer",
    month: "2026-06",
    when: "13–14 June 2026",
    dates: { start: "2026-06-13", end: "2026-06-14" },
    summary: "A weekend given over to the king of fruits.",
    description: [
      "Mango Fest brought the flavours of summer to life with a vibrant celebration dedicated to the king of fruits.",
      "From delicious bites and refreshing treats to fun experiences and summer vibes, the weekend was all about good food, great energy and mango lovers coming together.",
    ],
    facts: [
      { label: "When", value: "13–14 June 2026" },
      WHERE,
    ],
    theme: { from: "#ffc233", to: "#f2760c" },
    poster: {
      portrait: { src: "/images/events/mango-fest/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/mango-fest/photo-1.webp", width: 1200, height: 1600 },
      { src: "/images/events/mango-fest/photo-2.webp", width: 1200, height: 1600 },
      { src: "/images/events/mango-fest/photo-3.webp", width: 1200, height: 1600 },
      { src: "/images/events/mango-fest/photo-4.webp", width: 1600, height: 1200 },
      { src: "/images/events/mango-fest/photo-5.webp", width: 1600, height: 1200 },
      { src: "/images/events/mango-fest/photo-6.webp", width: 1200, height: 1600 },
    ],
  },
  {
    slug: "moments-with-mom",
    title: "Moments With MoM",
    subtitle: "Made To Be Remembered",
    month: "2026-05",
    when: "May 2026",
    summary: "This Mother's Day, make memories she'll actually remember.",
    description: [
      "Bring her to Felix Plaza for creative moments, shared smiles and little experiences made special.",
      "From tote bag painting to glow jar making, with a few delicious treats in between, it's all about celebrating her with time well spent. Come along and create your own special moments together.",
    ],
    facts: [
      { label: "When", value: "May 2026" },
      { label: "Activities", value: "Tote bag painting and glow jar making, with treats along the way" },
      WHERE,
    ],
    theme: { from: "#f7a1bd", to: "#e23d73" },
    poster: {
      portrait: { src: "/images/events/moments-with-mom/cover.webp", width: 1200, height: 1600 },
    },
    gallery: [
      { src: "/images/events/moments-with-mom/photo-1.webp", width: 1201, height: 1600 },
      { src: "/images/events/moments-with-mom/photo-2.webp", width: 1201, height: 1600 },
      { src: "/images/events/moments-with-mom/photo-3.webp", width: 1201, height: 1600 },
      { src: "/images/events/moments-with-mom/photo-4.webp", width: 1201, height: 1600 },
      { src: "/images/events/moments-with-mom/photo-5.webp", width: 1201, height: 1600 },
    ],
  },
];

/*
 * Parked: Felix Fun Club is out of the listing for now. Its artwork is still
 * in public/images/events/felix-fun-club, so adding this entry back to EVENTS
 * brings the event and its page straight back.
 *
 * {
 *   slug: "felix-fun-club",
 *   title: "Felix Fun Club",
 *   subtitle: "Make, Discover, Experiment, Create",
 *   month: "2026-08",
 *   when: "August 2026",
 *   ...
 * }
 */

/*
 * Retired: "Rangrez Night" was the teaser for the Navratri dandiya night,
 * which ran as Nav-Utsav (above). Its artwork is still in
 * public/images/events/rangrez-night.
 */

/** The event the page opens on. */
export const FEATURED_EVENT_SLUG = "furry-friends";

export function getEvent(slug: string) {
  return EVENTS.find((e) => e.slug === slug);
}

export type EventGroup = {
  key: string;
  /** Large heading, e.g. "September" or "Coming Soon" */
  title: string;
  /** Small line beside it, e.g. "2026" or "Dates to be announced" */
  note: string;
  /** Dated months before this one are in the past */
  past: boolean;
  events: FelixEvent[];
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Month groups in reading order: this month and later first, then events
 * still waiting on dates, then earlier months, most recent first. "Now" is
 * the build date, which is fine for a site that is rebuilt as events change.
 */
export function eventGroups(now = new Date()): EventGroup[] {
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const dated = new Map<string, FelixEvent[]>();
  const undated: FelixEvent[] = [];
  for (const e of EVENTS) {
    if (!e.month) undated.push(e);
    else dated.set(e.month, [...(dated.get(e.month) ?? []), e]);
  }
  const group = (month: string): EventGroup => {
    const [y, m] = month.split("-").map(Number);
    return {
      key: month,
      title: MONTH_NAMES[m - 1],
      note: String(y),
      past: month < thisMonth,
      events: dated.get(month)!,
    };
  };
  const months = [...dated.keys()];
  const upcoming = months.filter((m) => m >= thisMonth).sort().map(group);
  const earlier = months.filter((m) => m < thisMonth).sort().reverse().map(group);
  const tba: EventGroup[] = undated.length
    ? [{ key: "tba", title: "Coming Soon", note: "Dates to be announced", past: false, events: undated }]
    : [];
  return [...upcoming, ...tba, ...earlier];
}

/** The events either side of this one, in the order the page lists them. */
export function neighbours(slug: string) {
  const order = eventGroups().flatMap((g) => g.events);
  const i = order.findIndex((e) => e.slug === slug);
  return {
    previous: i > 0 ? order[i - 1] : undefined,
    next: i >= 0 && i < order.length - 1 ? order[i + 1] : undefined,
  };
}
