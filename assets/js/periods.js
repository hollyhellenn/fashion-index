/* ==========================================================
   The 14 periods of the timeline.
   - image: what the placeholder stands for (until real photos exist)
   - href:  the period page; null = not written yet ("coming soon")
   Paths are relative to the site root (index.html).
   ========================================================== */

const PERIODS = [
  { dates: "1900–1914",    title: "The Age of Elegance",          image: "S-bend corseted gown",    href: null },
  { dates: "1914–1918",    title: "Fashion at War",               image: "Wartime working dress",   href: null },
  { dates: "1919–1929",    title: "The Modern Woman",             image: "Drop-waist flapper dress", href: null },
  { dates: "1930–1939",    title: "Glamour & Surrealism",         image: "Bias-cut evening gown",   href: "periods/1930-1939.html" },
  { dates: "1939–1945",    title: "Fashion in Austerity",         image: "Utility suit",            href: null },
  { dates: "1946–1954",    title: "The New Look Era",             image: "Full-skirted New Look suit", href: null },
  { dates: "1955–1964",    title: "The Age of Youth",             image: "Shift dress",             href: null },
  { dates: "1965–1969",    title: "Space Age & Revolution",       image: "Space-age mini dress",    href: null },
  { dates: "1970–1979",    title: "Freedom & Rebellion",          image: "Bohemian maxi dress",     href: null },
  { dates: "1980–1989",    title: "Power & Excess",               image: "Power suit",              href: null },
  { dates: "1990–1999",    title: "Minimalism & Deconstruction",  image: "Slip dress",              href: null },
  { dates: "2000–2009",    title: "The Global Fashion Era",       image: "Logo-print look",         href: null },
  { dates: "2010–2019",    title: "The Digital Fashion Age",      image: "Streetwear on the runway", href: null },
  { dates: "2020–today",   title: "Fashion in Transition",        image: "Upcycled couture look",   href: null },
];
