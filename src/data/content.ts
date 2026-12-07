/** All brand copy in one place. Contains no statistics or claims that still need checking. */
/**
 * The photos shown inside the work, pet and diet friendly icons on hover or tap (the homepage's WE ARE
 * and the Our Story values). Temporary picks from the site's own photography: replace each path with
 * the final image (portrait, ideally about 378:525 and at least 760 x 1050).
 */
export const valuePhotos = {
  work: "/images/weare/work.webp",
  pet: "/images/weare/pet.webp",
  diet: "/images/weare/diet.webp",
} as const;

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
      { word: "WORK", photo: valuePhotos.work, text: "Find your focus at CAFE360, a welcoming work-friendly café in Nad Al Sheba 1, Dubai. Good coffee, fresh bites and a space to make your day productive." },
      { word: "PET", photo: valuePhotos.pet, text: "Good moments are better shared. Enjoy your favourite coffee and bites with your furry companion at our pet-friendly café in Nad Al Sheba, Dubai." },
      { word: "DIET", photo: valuePhotos.diet, text: "Explore nourishing bowls, fresh juices and balanced bites at CAFE360. Discover food that complements your lifestyle in Nad Al Sheba, Dubai." },
    ],
  },
  mood: { lead: "WHAT’S YOUR", word: "MOOD" },
  bento: { wellness: "WELLNESS CAFE", vibe: "VIBE" },
  reviews: { heading: "GOOD WORDS. GOOD FOOD." },
  cta: { heading: ["HUNGRY", "YET?"], sub: "Your next favourite is waiting.", button: "VISIT CAFE360" },
  // Our Story (/about). Describes the café without claims about facilities, sourcing or health.
  story: {
    label: "Our story · Nad Al Sheba 1, Dubai",
    heading: ["GOOD FOOD.", "GOOD MOOD.", "FULL CIRCLE."],
    lead: "CAFE360 is a modern wellness café in Nad Al Sheba 1, Dubai, bringing together good food, specialty coffee and everyday moments.",
    body: "From a productive morning to a relaxed afternoon, we believe a café should fit around the way you live, not the other way round.",
    idea: {
      label: "The idea",
      heading: "MORE THAN A CAFE.",
      text: "Three ideas shape every visit to CAFE360.",
      values: [
        { word: "WORK", icon: "work", text: "A welcoming café for productive mornings, coffee breaks and everyday conversations." },
        { word: "PET", icon: "pet", text: "A welcoming place for guests who like to spend their time with their furry companions." },
        { word: "DIET", icon: "diet", text: "A varied selection of food and drinks made to suit different tastes and lifestyles." },
      ],
    },
    food: {
      label: "Food & coffee",
      heading: "MADE FOR YOUR MOOD.",
      text: "From the first coffee of the day to something sweet in the afternoon, the menu moves with you.",
    },
    space: {
      label: "The café",
      heading: "YOUR EVERYDAY SPACE.",
      text: "Some mornings are for focus, some afternoons are for catching up. A coffee while you work, brunch with friends, a quiet moment of your own: CAFE360 is made for all of them.",
      more: [
        "At CAFE360, wellness is about finding balance in the everyday. A good cup of coffee, a satisfying meal and a moment to slow down can make all the difference.",
        "Located in Nad Al Sheba 1, Dubai, CAFE360 brings together fresh flavours, specialty coffee and a welcoming café culture. Whether you are stopping by for breakfast, meeting friends over brunch or taking a moment for yourself, there is always something to suit your mood."
      ],
    },
    meet: { label: "Find us", heading: ["MEET US IN", "NAD AL SHEBA."] },
  },
} as const;
