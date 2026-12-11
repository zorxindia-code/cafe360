/**
 * Size of every cutout in public/images/menu. `rise: true` means the photo is cropped at the
 * bottom (to leave out a logo printed on the cup), so it must sit on the bottom edge of its tile.
 */
export type ProductPhoto = { w: number; h: number; rise: boolean; smallW: number };
export const productPhotos: Record<string, ProductPhoto> = {
 "/images/menu/avacado-toast-poached-eggs-f2.webp": {
  "w": 900,
  "h": 654,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/avacado-toast-salmon-f1.webp": {
  "w": 900,
  "h": 660,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/avacado-toasted-poached-egg-f3.webp": {
  "w": 900,
  "h": 671,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-acai-new.webp": {
  "w": 900,
  "h": 847,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-blue-crash-new.webp": {
  "w": 900,
  "h": 872,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-mystic-matcha-new.webp": {
  "w": 900,
  "h": 878,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-green-dream-new.webp": {
  "w": 900,
  "h": 893,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-detox-glow-new.webp": {
  "w": 900,
  "h": 865,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-tropical-glow-new.webp": {
  "w": 900,
  "h": 893,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-watermelon-feta-new.webp": {
  "w": 900,
  "h": 879,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/salad-blood-sugar-level.webp": {
  "w": 900,
  "h": 591,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/salad-chicken-ceasar.webp": {
  "w": 900,
  "h": 592,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/salad-colon-cleaning.webp": {
  "w": 900,
  "h": 578,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/salad-flat-stomach.webp": {
  "w": 900,
  "h": 541,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/salad-tabbouloleh.webp": {
  "w": 900,
  "h": 580,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/salad-triple-berries.webp": {
  "w": 900,
  "h": 609,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/pancake-nutella.webp": {
  "w": 900,
  "h": 802,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-berries.webp": {
  "w": 900,
  "h": 671,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-classic.webp": {
  "w": 900,
  "h": 696,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-french-toast.webp": {
  "w": 900,
  "h": 768,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-pistachio.webp": {
  "w": 900,
  "h": 680,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-banana-cake.webp": {
  "w": 900,
  "h": 737,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-blueberry-muffin.webp": {
  "w": 900,
  "h": 720,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-brownies.webp": {
  "w": 892,
  "h": 666,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-chocolate-muffin.webp": {
  "w": 900,
  "h": 758,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-americano.webp": {
  "w": 691,
  "h": 327,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-flat-white.webp": {
  "w": 738,
  "h": 347,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-macchiato.webp": {
  "w": 738,
  "h": 347,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-cortado.webp": {
  "w": 738,
  "h": 347,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-expresso.webp": {
  "w": 522,
  "h": 364,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-matcha-latte.webp": {
  "w": 768,
  "h": 410,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-matcha-new.webp": {
  "w": 376,
  "h": 309,
  "rise": true,
  "smallW": 376
 },
 "/images/menu/hot-mochaccino.webp": {
  "w": 753,
  "h": 402,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-piccolo-glass.webp": {
  "w": 660,
  "h": 834,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-tuna-melt.webp": {
  "w": 900,
  "h": 429,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-piccolo.webp": {
  "w": 645,
  "h": 334,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-v60.webp": {
  "w": 734,
  "h": 535,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-tea-selections.webp": {
  "w": 645,
  "h": 385,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/hot-tisane-tea.webp": {
  "w": 675,
  "h": 359,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-iced-americano.webp": {
  "w": 508,
  "h": 338,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-raspberry-cano.webp": {
  "w": 500,
  "h": 315,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/ice-latte.webp": {
  "w": 465,
  "h": 331,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-iced-matcha-latte.webp": {
  "w": 518,
  "h": 414,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-iced-spanish-latte.webp": {
  "w": 530,
  "h": 376,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-drip-coffee.webp": {
  "w": 418,
  "h": 241,
  "rise": true,
  "smallW": 418
 },
 "/images/menu/hot-iced-v60.webp": {
  "w": 737,
  "h": 528,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/frappe-caramel.webp": {
  "w": 511,
  "h": 334,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/frappe-matcha.webp": {
  "w": 509,
  "h": 391,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/frappe-mocha.webp": {
  "w": 478,
  "h": 321,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/frappe-classic.webp": {
  "w": 509,
  "h": 353,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/protein-shake-cookies-cream.webp": {
  "w": 409,
  "h": 353,
  "rise": true,
  "smallW": 409
 },
 "/images/menu/protein-shake-date-me.webp": {
  "w": 396,
  "h": 354,
  "rise": true,
  "smallW": 396
 },
 "/images/menu/protein-shake-pb-j.webp": {
  "w": 414,
  "h": 374,
  "rise": true,
  "smallW": 414
 },
 "/images/menu/protein-shake-rumble-jungle.webp": {
  "w": 403,
  "h": 333,
  "rise": true,
  "smallW": 403
 },
 "/images/menu/protein-shake-power-protein-new.webp": {
  "w": 397,
  "h": 316,
  "rise": true,
  "smallW": 397
 },
 "/images/menu/protein-shake-ice-and-shake.webp": {
  "w": 412,
  "h": 406,
  "rise": true,
  "smallW": 412
 },
 "/images/menu/protein-shake-build-your-own.webp": {
  "w": 399,
  "h": 453,
  "rise": true,
  "smallW": 388
 },
 "/images/menu/protein-bar-fignuts.webp": {
  "w": 900,
  "h": 735,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-klalnana.webp": {
  "w": 900,
  "h": 758,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-nutri-tropix.webp": {
  "w": 900,
  "h": 750,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-nutty-date-delight-ball.webp": {
  "w": 900,
  "h": 602,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/smoothie-energy-booster.webp": {
  "w": 388,
  "h": 356,
  "rise": true,
  "smallW": 388
 },
 "/images/menu/smoothie-green-machine.webp": {
  "w": 379,
  "h": 286,
  "rise": true,
  "smallW": 379
 },
 "/images/menu/smoothie-mango-mania.webp": {
  "w": 403,
  "h": 334,
  "rise": true,
  "smallW": 403
 },
 "/images/menu/smoothie-pina-colada.webp": {
  "w": 408,
  "h": 360,
  "rise": true,
  "smallW": 408
 },
 "/images/menu/smoothie-ruby-antioxydont-blind.webp": {
  "w": 430,
  "h": 305,
  "rise": true,
  "smallW": 430
 },
 "/images/menu/smoothie-srawberry-fusin.webp": {
  "w": 388,
  "h": 344,
  "rise": true,
  "smallW": 388
 },
 "/images/menu/smoothie-build-your-own.webp": {
  "w": 399,
  "h": 453,
  "rise": true,
  "smallW": 388
 },
 "/images/menu/juice-carrot.webp": {
  "w": 424,
  "h": 397,
  "rise": true,
  "smallW": 424
 },
 "/images/menu/juice-green-apple.webp": {
  "w": 393,
  "h": 382,
  "rise": true,
  "smallW": 393
 },
 "/images/menu/juice-orange.webp": {
  "w": 418,
  "h": 345,
  "rise": true,
  "smallW": 418
 },
 "/images/menu/juice-watermelon.webp": {
  "w": 387,
  "h": 355,
  "rise": true,
  "smallW": 387
 },
 "/images/menu/mocktail-fresh-mint-lemonade.webp": {
  "w": 394,
  "h": 325,
  "rise": true,
  "smallW": 394
 },
 "/images/menu/mocktail-immunity-booster.webp": {
  "w": 408,
  "h": 298,
  "rise": true,
  "smallW": 408
 },
 "/images/menu/mocktail-incredible-hulk.webp": {
  "w": 402,
  "h": 323,
  "rise": true,
  "smallW": 402
 },
 "/images/menu/mocktail-the-shield.webp": {
  "w": 412,
  "h": 334,
  "rise": true,
  "smallW": 412
 },
 "/images/menu/cold-ginger-ice-tea.webp": {
  "w": 476,
  "h": 363,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-passion-fruit-ice-tea.webp": {
  "w": 491,
  "h": 285,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-peach-ice-tea.webp": {
  "w": 477,
  "h": 359,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/cold-blue-lagoon-mojito.webp": {
  "w": 433,
  "h": 365,
  "rise": true,
  "smallW": 433
 },
 "/images/menu/cold-blueberry-mojito.webp": {
  "w": 403,
  "h": 316,
  "rise": true,
  "smallW": 403
 },
 "/images/menu/cold-strawberry-mojito.webp": {
  "w": 430,
  "h": 291,
  "rise": true,
  "smallW": 430
 },
 "/images/menu/cold-classic-mojito.webp": {
  "w": 412,
  "h": 345,
  "rise": true,
  "smallW": 412
 },
 "/images/menu/cold-passion-fruit-mojito.webp": {
  "w": 415,
  "h": 329,
  "rise": true,
  "smallW": 415
 },
 "/images/menu/cold-evian-water.webp": {
  "w": 324,
  "h": 900,
  "rise": false,
  "smallW": 158
 },
 "/images/menu/cold-vitamin-well-upgrade.webp": {
  "w": 288,
  "h": 900,
  "rise": false,
  "smallW": 141
 },
 "/images/menu/cold-c4-energy-drink.webp": {
  "w": 900,
  "h": 551,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/cold-perrier-bottle.webp": {
  "w": 333,
  "h": 900,
  "rise": false,
  "smallW": 163
 },
 "/images/menu/cold-perrier-glass.webp": {
  "w": 739,
  "h": 583,
  "rise": true,
  "smallW": 440
 },
 "/images/menu/sandwich-beef-pastrami-new.webp": {
  "w": 900,
  "h": 212,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-chickado-new.webp": {
  "w": 900,
  "h": 358,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-halloumi-avocado-new.webp": {
  "w": 900,
  "h": 313,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-halloumi-pesto-new.webp": {
  "w": 900,
  "h": 325,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-labneh-new.webp": {
  "w": 900,
  "h": 361,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-melted-cheese-new.webp": {
  "w": 900,
  "h": 311,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-smoked-salmon-new.webp": {
  "w": 900,
  "h": 332,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/sandwich-smoked-turkey-new.webp": {
  "w": 900,
  "h": 337,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-blue-crash-black.webp": {
  "w": 696,
  "h": 646,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-berries-black.webp": {
  "w": 900,
  "h": 575,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/salad-triple-berries-black.webp": {
  "w": 646,
  "h": 458,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-nutty-date-delight-ball-black.webp": {
  "w": 672,
  "h": 448,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-macchiato-black.webp": {
  "w": 540,
  "h": 530,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/cold-iced-latte-black.webp": {
  "w": 560,
  "h": 576,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-tea-selections-black.webp": {
  "w": 900,
  "h": 688,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-acai-new-black.webp": {
  "w": 900,
  "h": 847,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-mystic-matcha-new-black.webp": {
  "w": 900,
  "h": 878,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-green-dream-new-black.webp": {
  "w": 900,
  "h": 893,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/bowl-tropical-glow-new-black.webp": {
  "w": 900,
  "h": 893,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-nutella-black.webp": {
  "w": 900,
  "h": 802,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-french-toast-black.webp": {
  "w": 900,
  "h": 768,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pancake-pistachio-black.webp": {
  "w": 900,
  "h": 680,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-banana-cake-black.webp": {
  "w": 900,
  "h": 737,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-blueberry-muffin-black.webp": {
  "w": 900,
  "h": 718,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-brownies-black.webp": {
  "w": 900,
  "h": 763,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/pastry-chocolate-muffin-black.webp": {
  "w": 900,
  "h": 760,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-fignuts-black.webp": {
  "w": 900,
  "h": 735,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-klalnana-black.webp": {
  "w": 900,
  "h": 758,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/protein-bar-nutri-tropix-black.webp": {
  "w": 900,
  "h": 750,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-americano-black.webp": {
  "w": 760,
  "h": 566,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-flat-white-black.webp": {
  "w": 760,
  "h": 571,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-macchiato-black.webp": {
  "w": 760,
  "h": 571,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-cappuccino-cortado-black.webp": {
  "w": 760,
  "h": 571,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-mochaccino-black.webp": {
  "w": 760,
  "h": 614,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-piccolo-black.webp": {
  "w": 760,
  "h": 615,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/avacado-toast-poached-eggs-f2-black.webp": {
  "w": 900,
  "h": 654,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/avacado-toast-salmon-f1-black.webp": {
  "w": 900,
  "h": 660,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/avacado-toasted-poached-egg-f3-black.webp": {
  "w": 900,
  "h": 671,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/hot-matcha-latte-black.webp": {
  "w": 760,
  "h": 638,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/ginger-tisane-tea.webp": {
  "w": 795,
  "h": 599,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/ginger-iced-tea.webp": {
  "w": 661,
  "h": 527,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/passion-fruit-iced-tea.webp": {
  "w": 663,
  "h": 529,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/peach-iced-tea.webp": {
  "w": 660,
  "h": 527,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/blue-lagoon-mojito.webp": {
  "w": 474,
  "h": 563,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/blueberry-mojito.webp": {
  "w": 472,
  "h": 567,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/strawberry-mojito.webp": {
  "w": 472,
  "h": 568,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/classic-mojito.webp": {
  "w": 472,
  "h": 564,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/fresh-mint-lemonade.webp": {
  "w": 490,
  "h": 459,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/immunity-booster.webp": {
  "w": 481,
  "h": 464,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/incredible-hulk.webp": {
  "w": 485,
  "h": 465,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/the-shield.webp": {
  "w": 486,
  "h": 464,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/piccolo.webp": {
  "w": 236,
  "h": 298,
  "rise": false,
  "smallW": 236
 },
 "/images/menu/ai/v60.webp": {
  "w": 388,
  "h": 318,
  "rise": false,
  "smallW": 388
 },
 "/images/menu/ai/expresso.webp": {
  "w": 379,
  "h": 302,
  "rise": false,
  "smallW": 379
 },
 "/images/menu/ai/hot-matcha-latte.webp": {
  "w": 368,
  "h": 302,
  "rise": false,
  "smallW": 368
 },
 "/images/menu/ai/macchiato.webp": {
  "w": 374,
  "h": 296,
  "rise": false,
  "smallW": 374
 },
 "/images/menu/ai/mochaccino.webp": {
  "w": 373,
  "h": 303,
  "rise": false,
  "smallW": 373
 },
 "/images/menu/ai/iced-americano.webp": {
  "w": 489,
  "h": 478,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/raspberry-cano.webp": {
  "w": 485,
  "h": 482,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/ice-latte.webp": {
  "w": 489,
  "h": 468,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/iced-matcha-latte.webp": {
  "w": 491,
  "h": 482,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/carrot.webp": {
  "w": 474,
  "h": 429,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/green-apple.webp": {
  "w": 473,
  "h": 431,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/orange.webp": {
  "w": 473,
  "h": 431,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/watermelon.webp": {
  "w": 473,
  "h": 431,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/perrier-sparkling-water-with-lemon.webp": {
  "w": 841,
  "h": 900,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/americano.webp": {
  "w": 503,
  "h": 401,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/cappuccino.webp": {
  "w": 503,
  "h": 407,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/cafe-latte.webp": {
  "w": 504,
  "h": 405,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/spanish-latte.webp": {
  "w": 504,
  "h": 409,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/passion-fruit-mojito.webp": {
  "w": 741,
  "h": 900,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/caramel-frappe.webp": {
  "w": 498,
  "h": 481,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/matcha-frappe.webp": {
  "w": 498,
  "h": 483,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/mocha-frappe.webp": {
  "w": 498,
  "h": 508,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/press-d-frappe.webp": {
  "w": 496,
  "h": 505,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/rubby-antioxidant-blend.webp": {
  "w": 592,
  "h": 565,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/strawberry-fusion.webp": {
  "w": 597,
  "h": 549,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/smoothies-build-your-own.webp": {
  "w": 596,
  "h": 558,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/power-protein.webp": {
  "w": 608,
  "h": 585,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/ice-and-shake.webp": {
  "w": 607,
  "h": 585,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/build-your-own.webp": {
  "w": 602,
  "h": 588,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/energy-booster.webp": {
  "w": 497,
  "h": 485,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/green-machine.webp": {
  "w": 479,
  "h": 484,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/mango-mania.webp": {
  "w": 479,
  "h": 484,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/pina-colada.webp": {
  "w": 480,
  "h": 485,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/cookies-cream.webp": {
  "w": 484,
  "h": 498,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/dates-me.webp": {
  "w": 485,
  "h": 498,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/pb-j.webp": {
  "w": 485,
  "h": 498,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/rumble-in-the-jungle.webp": {
  "w": 484,
  "h": 498,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/iced-spanish-latte.webp": {
  "w": 618,
  "h": 566,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/cold-drip-coffee.webp": {
  "w": 497,
  "h": 585,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/iced-v60.webp": {
  "w": 697,
  "h": 546,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/perrier-sparkling-water.webp": {
  "w": 313,
  "h": 900,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/detox-me-later-glow-bowl.webp": {
  "w": 574,
  "h": 585,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/tropical-glow-bowl.webp": {
  "w": 589,
  "h": 581,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/watermelon-feta.webp": {
  "w": 582,
  "h": 575,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/c4-energy-drink.webp": {
  "w": 900,
  "h": 591,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/acai-bowl.webp": {
  "w": 484,
  "h": 449,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/blue-crash-bowl.webp": {
  "w": 484,
  "h": 451,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/mystic-matcha-bowl.webp": {
  "w": 485,
  "h": 454,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/green-dream-bowl.webp": {
  "w": 493,
  "h": 456,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/blood-sugar-level.webp": {
  "w": 476,
  "h": 460,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/chicken-ceasar.webp": {
  "w": 484,
  "h": 465,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/colon-cleaning.webp": {
  "w": 479,
  "h": 465,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/flat-stomach.webp": {
  "w": 484,
  "h": 465,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/banana-bread.webp": {
  "w": 505,
  "h": 412,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/blueberry-muffin.webp": {
  "w": 502,
  "h": 450,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/brownies.webp": {
  "w": 504,
  "h": 411,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/chocolate-muffin.webp": {
  "w": 504,
  "h": 469,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/nutella-pancake.webp": {
  "w": 495,
  "h": 488,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/berries-pancake.webp": {
  "w": 500,
  "h": 490,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/classic-pancake.webp": {
  "w": 499,
  "h": 489,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/french-toast.webp": {
  "w": 500,
  "h": 490,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/tabbouloleh-salad.webp": {
  "w": 697,
  "h": 675,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/triple-berries-salad.webp": {
  "w": 698,
  "h": 675,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/pistachio-pancake.webp": {
  "w": 900,
  "h": 749,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/evian-water.webp": {
  "w": 306,
  "h": 900,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/avacado-toast-with-poached-eggs.webp": {
  "w": 620,
  "h": 534,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/avacado-toast-with-salmon.webp": {
  "w": 637,
  "h": 543,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/avacado-toast-with-green-olives.webp": {
  "w": 635,
  "h": 541,
  "rise": false,
  "smallW": 440
 },
 "/images/menu/ai/vitamin-well-upgrade.webp": {
  "w": 284,
  "h": 900,
  "rise": false,
  "smallW": 430
 },
 "/images/menu/ai/cortado.webp": {
  "w": 356,
  "h": 288,
  "rise": false,
  "smallW": 356
 },
 "/images/menu/ai/flat-white.webp": {
  "w": 360,
  "h": 288,
  "rise": false,
  "smallW": 360
 }
};
