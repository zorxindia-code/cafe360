/** All brand copy in one place. Contains no statistics or claims that still need checking. */
export const content = {
  marquee: ["GOOD FOOD", "GOOD COFFEE", "GOOD MOOD", "FULL CIRCLE"],
  intro: {
    label: "01 — THE CAFE360 CULTURE",
    heading: ["GOOD FOOD.", "GOOD MOOD.", "FULL CIRCLE."],
    body: "Come for a bite, stay for a coffee, leave in a better mood. That is the whole idea.",
    highlights: [
      { icon: "bite", title: "Fresh Bites" },
      { icon: "cup", title: "Specialty Coffee" },
      { icon: "ring", title: "Good Times" },
    ],
  },
  menu: { heading: "EXPLORE OUR MENU.", sub: "Find your next favourite." },
  stages: {
    label: "02 — THE CAFE360 EXPERIENCE",
    heading: ["THREE STEPS.", "GOOD TIMES."],
    steps: [
      { n: "01", title: "PICK", text: "Find your favourite." },
      { n: "02", title: "WE PREPARE", text: "Made with care." },
      { n: "03", title: "ENJOY", text: "Every bite counts." },
    ],
  },
  // The three values, in scroll order. The full address lives in data/locations.ts only.
  weAre: {
    lead: "WE ARE",
    tail: "FRIENDLY",
    values: [
      { word: "WORK", text: "Find your focus at CAFE360, a welcoming work-friendly café in Nad Al Sheba 1, Dubai. Good coffee, fresh bites and a space to make your day productive." },
      { word: "PET", text: "Good moments are better shared. Enjoy your favourite coffee and bites with your furry companion at our pet-friendly café in Nad Al Sheba, Dubai." },
      { word: "DIET", text: "Explore nourishing bowls, fresh juices and balanced bites at CAFE360. Discover food that complements your lifestyle in Nad Al Sheba, Dubai." },
    ],
  },
  mood: { lead: "WHAT’S YOUR", word: "MOOD" },
  bento: { wellness: "WELLNESS CAFE", vibe: "VIBE" },
  reviews: { heading: "GOOD WORDS. GOOD FOOD." },
  cta: { heading: ["HUNGRY", "YET?"], sub: "Your next favourite is waiting.", button: "VISIT CAFE360" },
} as const;
