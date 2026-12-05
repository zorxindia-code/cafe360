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
  weAre: { lead: "WE ARE", tail: "FRIENDLY", words: ["WORK", "PET", "DIET"] },
  mood: { lead: "WHAT’S YOUR", word: "MOOD" },
  reviews: { heading: "GOOD WORDS. GOOD FOOD." },
  cta: { heading: ["HUNGRY", "YET?"], sub: "Your next favourite is waiting.", button: "VISIT CAFE360" },
} as const;
