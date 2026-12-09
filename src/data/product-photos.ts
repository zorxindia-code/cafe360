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
 }
};
