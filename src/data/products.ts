// Names, prices and descriptions are copied exactly from the source menu. Original spellings are kept.
export type Product = {
  id: string; name: string; categorySlug: string; subcategory: string; sourceCategory?: string;
  description: string; price: number; currency: "AED"; image: string | null; badge?: string;
  ingredients?: string[]; size?: string;
  nutrition?: { protein?: string; carbohydrates?: string; calories?: string };
};

export const products: Product[] = [
  {
    "id": "avacado-toast-with-poached-eggs",
    "name": "Avacado Toast with Poached Eggs",
    "categorySlug": "fresh-start",
    "subcategory": "Breakfast",
    "sourceCategory": "Breakfast",
    "description": "Creamy avocado toast topped with poached eggs and served with a fresh garden salad",
    "price": 41,
    "currency": "AED",
    "image": "/images/menu/avacado-toast-poached-eggs-f2.webp",
    "ingredients": [
      "Sourdough bread",
      "2 eggs",
      "Mashed avocado",
      "Cherry tomatoes",
      "Lettuce",
      "Radish",
      "Labneh cheese",
      "Black pepper",
      "Table salt"
    ]
  },
  {
    "id": "avacado-toast-with-salmon",
    "name": "Avacado Toast with Salmon",
    "categorySlug": "fresh-start",
    "subcategory": "Breakfast",
    "sourceCategory": "Breakfast",
    "description": "Creamy avocado toast topped with salmon and served with a fresh garden salad",
    "price": 49,
    "currency": "AED",
    "image": "/images/menu/avacado-toast-salmon-f1.webp",
    "ingredients": [
      "Sourdough bread",
      "Smoked salmon",
      "Mashed avocado",
      "Cherry tomatoes",
      "Cucumber",
      "Lettuce",
      "Radish",
      "Black pepper",
      "Sesame seeds",
      "Table salt"
    ]
  },
  {
    "id": "avacado-toast-with-green-olives",
    "name": "Avacado Toast with Green Olives",
    "categorySlug": "fresh-start",
    "subcategory": "Breakfast",
    "sourceCategory": "Breakfast",
    "description": "Avocado toast with a poached egg, served with a fresh garden salad",
    "price": 41,
    "currency": "AED",
    "image": "/images/menu/avacado-toasted-poached-egg-f3.webp",
    "ingredients": [
      "Sourdough bread",
      "Green olives",
      "Mashed avocado",
      "Cherry tomatoes",
      "Lettuce",
      "Radish",
      "Labneh cheese",
      "Black pepper",
      "Sesame seeds",
      "Table salt"
    ]
  },
  {
    "id": "acai-bowl",
    "name": "Acai Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "Açaí topped with banana, berries, granola and peanut butter",
    "price": 46,
    "currency": "AED",
    "image": "/images/menu/bowl-acai-new.webp",
    "badge": "VG",
    "ingredients": [
      "Acai puree",
      "Banana",
      "Berries",
      "Homemade granola",
      "Chia seeds",
      "Peanut butter"
    ]
  },
  {
    "id": "blue-crash-bowl",
    "name": "Blue Crash Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "A vibrant blue smoothie bowl with mango, banana, berries and granola",
    "price": 44,
    "currency": "AED",
    "image": "/images/menu/bowl-blue-crash-new.webp",
    "badge": "VG",
    "ingredients": [
      "Greek yogurt",
      "Blue spirulina",
      "Mango",
      "Homemade granola",
      "Banana",
      "Berries",
      "Maple syrup"
    ]
  },
  {
    "id": "mystic-matcha-bowl",
    "name": "Mystic Matcha Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "A berry smoothie bowl with avocado, banana, cucumber and granola",
    "price": 44,
    "currency": "AED",
    "image": "/images/menu/bowl-mystic-matcha-new.webp",
    "badge": "VG",
    "ingredients": [
      "Greek yogurt",
      "Blue spirulina",
      "Blue matcha",
      "Mango",
      "Berries",
      "Avocado",
      "Cucumber",
      "Homemade granola"
    ]
  },
  {
    "id": "green-dream-bowl",
    "name": "Green Dream Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "A colourful wellness bowl with fruit, vegetables, nuts and granola",
    "price": 44,
    "currency": "AED",
    "image": "/images/menu/bowl-green-dream-new.webp",
    "badge": "VG",
    "ingredients": [
      "Greek yogurt",
      "Moringa",
      "Green spirulina",
      "Kiwi",
      "Banana",
      "Mango",
      "Homemade granola",
      "Apricot",
      "Beetroot",
      "Toasted almond",
      "Berries"
    ]
  },
  {
    "id": "detox-me-later-glow-bowl",
    "name": "Detox Me Later Glow Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "A pink smoothie bowl topped with tropical fruit, berries and pomegranate",
    "price": 44,
    "currency": "AED",
    "image": "/images/menu/bowl-detox-glow-new.webp",
    "badge": "VG",
    "ingredients": [
      "Greek yogurt",
      "Pink matcha",
      "Banana",
      "Mango",
      "Dragon fruit",
      "Berries",
      "Pomegranate",
      "Homemade granola"
    ]
  },
  {
    "id": "tropical-glow-bowl",
    "name": "Tropical Glow Bowl",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "A tropical green bowl with avocado, mango, pineapple and berries",
    "price": 44,
    "currency": "AED",
    "image": "/images/menu/bowl-tropical-glow-new.webp",
    "badge": "VG",
    "ingredients": [
      "Greek yogurt",
      "Avocado",
      "Mango",
      "Banana",
      "Homemade granola",
      "Pineapple",
      "Berries",
      "Pistachio"
    ]
  },
  {
    "id": "watermelon-feta",
    "name": "Watermelon Feta",
    "categorySlug": "fresh-start",
    "subcategory": "Bowls",
    "sourceCategory": "Healthy Bowls",
    "description": "Fresh watermelon, feta, chia seeds and mint",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/bowl-watermelon-feta-new.webp",
    "badge": "V",
    "ingredients": [
      "Watermelon",
      "Feta cheese",
      "Lemon",
      "Chia seeds"
    ]
  },
  {
    "id": "blood-sugar-level",
    "name": "Blood Sugar Level",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Chickpeas, avocado, cucumber, tomatoes, radish and olives",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/salad-blood-sugar-level.webp",
    "badge": "VG",
    "ingredients": [
      "Chickpeas",
      "Cucumber",
      "Cherry tomatoes",
      "Avocado",
      "Green olives",
      "Radish",
      "Green onions",
      "Parsley",
      "Black pepper",
      "Olive oil",
      "Lemon juice",
      "Table salt"
    ]
  },
  {
    "id": "chicken-ceasar",
    "name": "Chicken Ceasar",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Grilled chicken, avocado, baby gem, parmesan and croutons",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/salad-chicken-ceasar.webp",
    "ingredients": [
      "Lettuce",
      "Grilled chicken",
      "Avocado",
      "Cherry tomatoes",
      "Croutons",
      "Parmesan cheese"
    ]
  },
  {
    "id": "colon-cleaning",
    "name": "Colon Cleaning",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Beetroot, carrot and cabbage in a bright citrus dressing",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/salad-colon-cleaning.webp",
    "badge": "VG",
    "ingredients": [
      "Carrot",
      "Beetroot",
      "Cabbage",
      "Red apple",
      "Table salt",
      "Lemon juice"
    ]
  },
  {
    "id": "flat-stomach",
    "name": "Flat Stomach",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Green peas, cucumber and red cabbage with fresh herbs",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/salad-flat-stomach.webp",
    "badge": "VG",
    "ingredients": [
      "Red cabbage",
      "Green peas",
      "Cucumber",
      "Parsley",
      "Green onion",
      "Black pepper",
      "Lemon juice",
      "Table salt"
    ]
  },
  {
    "id": "tabbouloleh-salad",
    "name": "Tabbouloleh Salad",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Couscous, cucumber, tomato, herbs and red onion",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/salad-tabbouloleh.webp",
    "badge": "VG",
    "ingredients": [
      "Bulgur wheat",
      "Cherry tomatoes",
      "Cucumber",
      "Red onions",
      "Parsley",
      "Green onion"
    ]
  },
  {
    "id": "triple-berries-salad",
    "name": "Triple Berries Salad",
    "categorySlug": "fresh-start",
    "subcategory": "Salads",
    "sourceCategory": "Salads",
    "description": "Spinach, strawberries, blueberries, blackberries and feta",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/salad-triple-berries.webp",
    "badge": "V",
    "ingredients": [
      "Baby spinach",
      "Homemade granola",
      "Berries",
      "Feta cheese"
    ]
  },
  {
    "id": "nutella-pancake",
    "name": "Nutella Pancake",
    "categorySlug": "fresh-start",
    "subcategory": "Pancakes",
    "sourceCategory": "Pancakes",
    "description": "Fluffy pancakes layered with Nutella and finished with fresh berries",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/pancake-nutella.webp",
    "badge": "V",
    "ingredients": [
      "Greek yogurt cream"
    ]
  },
  {
    "id": "berries-pancake",
    "name": "Berries Pancake",
    "categorySlug": "fresh-start",
    "subcategory": "Pancakes",
    "sourceCategory": "Pancakes",
    "description": "Fluffy pancakes topped with strawberries, blueberries, raspberries and blackberries",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/pancake-berries.webp",
    "badge": "V",
    "ingredients": [
      "Greek yogurt cream"
    ]
  },
  {
    "id": "classic-pancake",
    "name": "Classic Pancake",
    "categorySlug": "fresh-start",
    "subcategory": "Pancakes",
    "sourceCategory": "Pancakes",
    "description": "Classic fluffy pancakes finished with cream, berries and a touch of syrup",
    "price": 27,
    "currency": "AED",
    "image": "/images/menu/pancake-classic.webp",
    "badge": "V",
    "ingredients": [
      "Greek yogurt cream"
    ]
  },
  {
    "id": "french-toast",
    "name": "French Toast",
    "categorySlug": "fresh-start",
    "subcategory": "Pancakes",
    "sourceCategory": "Pancakes",
    "description": "Golden French toast served with banana, cream and fresh berries",
    "price": 46,
    "currency": "AED",
    "image": "/images/menu/pancake-french-toast.webp",
    "badge": "V",
    "ingredients": [
      "Greek yogurt cream"
    ]
  },
  {
    "id": "pistachio-pancake",
    "name": "Pistachio Pancake",
    "categorySlug": "fresh-start",
    "subcategory": "Pancakes",
    "sourceCategory": "Pancakes",
    "description": "Fluffy pancakes topped with pistachio cream, crushed pistachios and fresh fruit",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/pancake-pistachio.webp",
    "badge": "V",
    "ingredients": [
      "Greek yogurt cream"
    ]
  },
  {
    "id": "banana-bread",
    "name": "Banana Bread",
    "categorySlug": "fresh-start",
    "subcategory": "Cakes & Pastries",
    "sourceCategory": "Cakes & Pastries",
    "description": "A soft, moist slice of classic banana bread",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/pastry-banana-cake.webp"
  },
  {
    "id": "blueberry-muffin",
    "name": "Blueberry Muffin",
    "categorySlug": "fresh-start",
    "subcategory": "Cakes & Pastries",
    "sourceCategory": "Cakes & Pastries",
    "description": "A tender muffin baked with juicy blueberries",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/pastry-blueberry-muffin.webp"
  },
  {
    "id": "brownies",
    "name": "Brownies",
    "categorySlug": "fresh-start",
    "subcategory": "Cakes & Pastries",
    "sourceCategory": "Cakes & Pastries",
    "description": "A rich, fudgy chocolate brownie",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/pastry-brownies.webp"
  },
  {
    "id": "chocolate-muffin",
    "name": "Chocolate Muffin",
    "categorySlug": "fresh-start",
    "subcategory": "Cakes & Pastries",
    "sourceCategory": "Cakes & Pastries",
    "description": "A soft chocolate muffin with a deeply cocoa-rich finish",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/pastry-chocolate-muffin.webp"
  },
  {
    "id": "americano",
    "name": "Americano",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Espresso lengthened with hot water for a smooth, bold cup",
    "price": 19,
    "currency": "AED",
    "image": "/images/menu/hot-americano.webp"
  },
  {
    "id": "cappuccino",
    "name": "Cappuccino",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Espresso with silky steamed milk and a smooth foam finish",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-cappuccino-flat-white.webp"
  },
  {
    "id": "cafe-latte",
    "name": "Cafe Latte",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Espresso marked with silky milk and a smooth foam finish",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-cappuccino-macchiato.webp"
  },
  {
    "id": "spanish-latte",
    "name": "Spanish Latte",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Espresso balanced with warm, lightly textured milk",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-cappuccino-cortado.webp"
  },
  {
    "id": "expresso",
    "name": "Expresso",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "A rich, full-bodied single shot",
    "price": 17,
    "currency": "AED",
    "image": "/images/menu/hot-expresso.webp"
  },
  {
    "id": "hot-matcha-latte",
    "name": "Hot Matcha Latte",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Matcha whisked with smooth steamed milk",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/hot-matcha-latte.webp",
    "badge": "V",
    "ingredients": [
      "Matcha green tea",
      "Steamed milk and froth"
    ]
  },
  {
    "id": "matcha",
    "name": "Matcha",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Smooth matcha served warm with a creamy finish",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/hot-matcha-new.webp",
    "badge": "V"
  },
  {
    "id": "mochaccino",
    "name": "Mochaccino",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Espresso, chocolate and silky steamed milk",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/hot-mochaccino.webp",
    "ingredients": [
      "Single shot espresso",
      "Chocolate",
      "Steamed milk and froth"
    ],
    "size": "8 oz"
  },
  {
    "id": "cortado",
    "name": "Cortado",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "A short espresso softened with textured milk",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-piccolo.webp"
  },
  {
    "id": "flat-white",
    "name": "Flat White",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Velvety espresso with smooth steamed milk and a fine microfoam finish",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-piccolo.webp"
  },
  {
    "id": "piccolo",
    "name": "Piccolo",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "A short espresso softened with smooth steamed milk",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/hot-piccolo.webp"
  },
  {
    "id": "v60",
    "name": "V60",
    "categorySlug": "hot-beverages",
    "subcategory": "Coffee",
    "sourceCategory": "Hot Beverages",
    "description": "Hand-poured filter coffee with a clean, aromatic finish",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/hot-v60.webp",
    "ingredients": [
      "Coffee origin"
    ],
    "size": "8 oz"
  },
  {
    "id": "tea-selections",
    "name": "Tea Selections",
    "categorySlug": "hot-beverages",
    "subcategory": "Teas",
    "sourceCategory": "Hot Beverages",
    "description": "A curated selection of classic hot teas",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/hot-tea-selections.webp",
    "badge": "V",
    "ingredients": [
      "Green tea with mint",
      "Green tea with jasmine",
      "Camomile tea",
      "English breakfast tea",
      "Earl Grey tea"
    ]
  },
  {
    "id": "ginger-tisane-tea",
    "name": "Ginger Tisane Tea",
    "categorySlug": "hot-beverages",
    "subcategory": "Teas",
    "sourceCategory": "Hot Beverages",
    "description": "A soothing caffeine-free herbal infusion",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/hot-tisane-tea.webp",
    "badge": "VG",
    "ingredients": [
      "Ginger",
      "Lemon juice",
      "Honey"
    ]
  },
  {
    "id": "iced-americano",
    "name": "Iced Americano",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Double espresso poured over ice",
    "price": 19,
    "currency": "AED",
    "image": "/images/menu/cold-iced-americano.webp",
    "ingredients": [
      "Double shots of espresso",
      "Ice cubes and water"
    ],
    "size": "14 oz"
  },
  {
    "id": "raspberry-cano",
    "name": "Raspberry-Cano",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "A refreshing raspberry-infused iced Americano",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/cold-raspberry-cano.webp",
    "ingredients": [
      "Double shots of espresso",
      "Raspberry syrup",
      "Ice cubes and water"
    ],
    "size": "14 oz"
  },
  {
    "id": "ice-latte",
    "name": "Ice Latte",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Espresso layered with chilled milk and served over ice",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/ice-latte.webp",
    "ingredients": [
      "Espresso",
      "Chilled milk",
      "Ice cubes"
    ],
    "size": "14 oz"
  },
  {
    "id": "iced-matcha-latte",
    "name": "Iced Matcha Latte",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Matcha shaken with chilled milk and ice",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/cold-iced-matcha-latte.webp",
    "badge": "V",
    "ingredients": [
      "Matcha green tea",
      "Ice cubes and milk"
    ],
    "size": "14 oz"
  },
  {
    "id": "iced-spanish-latte",
    "name": "Iced Spanish Latte",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Espresso, chilled milk and gentle sweetness",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/cold-iced-spanish-latte.webp",
    "ingredients": [
      "Double shot of espresso",
      "Sweet condensed milk",
      "Ice cubes and cold milk"
    ],
    "size": "14 oz"
  },
  {
    "id": "cold-drip-coffee",
    "name": "Cold Drip Coffee",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Slow-dripped cold coffee with a smooth, bold finish",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/cold-drip-coffee.webp",
    "ingredients": [
      "Slow-dripped cold coffee"
    ]
  },
  {
    "id": "iced-v60",
    "name": "Iced V60",
    "categorySlug": "ice-beverages",
    "subcategory": "Iced Coffee",
    "sourceCategory": "Cold Beverages",
    "description": "Hand-brewed filter coffee served over ice",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/hot-iced-v60.webp",
    "ingredients": [
      "Coffee origin",
      "Ice cubes"
    ],
    "size": "14 oz"
  },
  {
    "id": "caramel-frappe",
    "name": "Caramel Frappe",
    "categorySlug": "ice-beverages",
    "subcategory": "Frappe",
    "sourceCategory": "Frappes",
    "description": "Espresso, caramel and chilled milk blended until smooth",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/frappe-caramel.webp",
    "ingredients": [
      "Double shots of espresso",
      "Caramel syrup",
      "Vanilla ice cream"
    ],
    "size": "14 oz"
  },
  {
    "id": "matcha-frappe",
    "name": "Matcha Frappe",
    "categorySlug": "ice-beverages",
    "subcategory": "Frappe",
    "sourceCategory": "Frappes",
    "description": "Matcha and chilled milk blended to a creamy finish",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/frappe-matcha.webp",
    "badge": "V",
    "ingredients": [
      "Matcha green tea",
      "Vanilla ice cream"
    ],
    "size": "14 oz"
  },
  {
    "id": "mocha-frappe",
    "name": "Mocha Frappe",
    "categorySlug": "ice-beverages",
    "subcategory": "Frappe",
    "sourceCategory": "Frappes",
    "description": "Espresso, dark chocolate and chilled milk blended until smooth",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/frappe-mocha.webp",
    "ingredients": [
      "Single shot of espresso",
      "Chocolate",
      "Vanilla ice cream"
    ],
    "size": "14 oz"
  },
  {
    "id": "press-d-frappe",
    "name": "Press’d Frappe",
    "categorySlug": "ice-beverages",
    "subcategory": "Frappe",
    "sourceCategory": "Frappes",
    "description": "Our signature creamy coffee frappe",
    "price": 29,
    "currency": "AED",
    "image": "/images/menu/frappe-classic.webp",
    "ingredients": [
      "Double shots of espresso",
      "Vanilla ice cream"
    ],
    "size": "14 oz"
  },
  {
    "id": "cookies-cream",
    "name": "Cookies & Cream",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "Cookies-and-cream protein blended with chilled milk",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-cookies-cream.webp",
    "ingredients": [
      "Chocolate",
      "Banana",
      "Granola",
      "Peanut butter",
      "Whey protein",
      "Cocoa powder",
      "Milk"
    ],
    "nutrition": {
      "protein": "35g",
      "carbohydrates": "74g",
      "calories": "461 kcal"
    }
  },
  {
    "id": "dates-me",
    "name": "Dates Me",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "Dates, banana and protein blended into a naturally sweet shake",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-date-me.webp",
    "ingredients": [
      "Dates fruits",
      "Banana",
      "Granola",
      "Whey protein",
      "Milk"
    ],
    "nutrition": {
      "protein": "34g",
      "carbohydrates": "85g",
      "calories": "463 kcal"
    }
  },
  {
    "id": "pb-j",
    "name": "PB & J",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "Peanut butter, berries and protein blended until smooth",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-pb-j.webp",
    "ingredients": [
      "Strawberry",
      "Raspberry",
      "Banana",
      "Granola",
      "Peanut butter",
      "Beetroot",
      "Whey protein",
      "Milk"
    ],
    "nutrition": {
      "protein": "35g",
      "carbohydrates": "64g",
      "calories": "455 kcal"
    }
  },
  {
    "id": "rumble-in-the-jungle",
    "name": "Rumble in the Jungle",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "A green protein blend with banana and leafy greens",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-rumble-jungle.webp",
    "ingredients": [
      "Avocado",
      "Broccoli",
      "Baby spinach",
      "Kale",
      "Banana",
      "Whey",
      "Milk"
    ],
    "nutrition": {
      "protein": "31g",
      "carbohydrates": "46g",
      "calories": "378 kcal"
    }
  },
  {
    "id": "power-protein",
    "name": "Power Protein",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "A smooth, creamy protein shake made to fuel your day",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-power-protein-new.webp",
    "ingredients": [
      "Acai puree",
      "Blueberries",
      "Cherry",
      "Banana",
      "Beetroot",
      "Whey protein powder"
    ]
  },
  {
    "id": "ice-and-shake",
    "name": "Ice and Shake",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "A chilled, creamy protein shake blended smooth over ice",
    "price": 26,
    "currency": "AED",
    "image": "/images/menu/protein-shake-ice-and-shake.webp"
  },
  {
    "id": "build-your-own",
    "name": "Build Your Own",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Shakes",
    "sourceCategory": "Protein Shakes",
    "description": "Choose your preferred ingredients and create your own protein shake",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/protein-shake-build-your-own.webp",
    "ingredients": [
      "Type in the comment area your choice of three selected fruits, protein powder, and milk"
    ]
  },
  {
    "id": "fignuts",
    "name": "Fignuts",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Bars",
    "sourceCategory": "Protein Bars",
    "description": "Figs, nuts and seeds pressed into a naturally energising bar",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/protein-bar-fignuts.webp",
    "badge": "VG",
    "ingredients": [
      "Figs",
      "Cashew nuts",
      "Raisins"
    ]
  },
  {
    "id": "walnana",
    "name": "Walnana",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Bars",
    "sourceCategory": "Protein Bars",
    "description": "A rich cacao and nut protein bar with a smooth finish",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/protein-bar-klalnana.webp",
    "badge": "VG",
    "ingredients": [
      "Banana",
      "Walnuts",
      "Raisins",
      "Apricot",
      "Oat",
      "Thin layer of chocolate"
    ]
  },
  {
    "id": "nutri-tropix",
    "name": "Nutri Tropix",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Bars",
    "sourceCategory": "Protein Bars",
    "description": "A layered tropical fruit and nut energy bar",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/protein-bar-nutri-tropix.webp",
    "badge": "VG",
    "ingredients": [
      "Coconut",
      "Pineapple",
      "Cashew nuts",
      "Apricots",
      "Dates"
    ]
  },
  {
    "id": "nutty-date-delight-ball",
    "name": "Nutty Date Delight Ball",
    "categorySlug": "protein-shakes-bars",
    "subcategory": "Protein Bars",
    "sourceCategory": "Protein Bars",
    "description": "Chocolate-coated date and nut energy balls",
    "price": 16,
    "currency": "AED",
    "image": "/images/menu/protein-bar-nutty-date-delight-ball.webp",
    "badge": "VG",
    "ingredients": [
      "Almond",
      "Dates",
      "Thin layer of chocolate"
    ]
  },
  {
    "id": "energy-booster",
    "name": "Energy Booster",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Mixed berries, banana and a naturally energising fruit blend",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-energy-booster.webp",
    "badge": "VG",
    "ingredients": [
      "Cherry fruit"
    ]
  },
  {
    "id": "green-machine",
    "name": "Green Machine",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Leafy greens, apple, banana and a fresh tropical blend",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-green-machine.webp",
    "badge": "VG",
    "ingredients": [
      "Kale",
      "Broccoli",
      "Baby spinach",
      "Banana",
      "Pineapple",
      "Avocado",
      "Apple juice"
    ],
    "nutrition": {
      "protein": "35g",
      "carbohydrates": "64g",
      "calories": "455 kcal"
    }
  },
  {
    "id": "mango-mania",
    "name": "Mango Mania",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Mango, banana and tropical fruit blended until smooth",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-mango-mania.webp",
    "badge": "VG",
    "ingredients": [
      "Mango",
      "Pineapple",
      "Peach",
      "Apple juice"
    ],
    "nutrition": {
      "protein": "31g",
      "carbohydrates": "46g",
      "calories": "378 kcal"
    }
  },
  {
    "id": "pina-colada",
    "name": "Pina Colada",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Pineapple and coconut blended into a creamy tropical smoothie",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-pina-colada.webp",
    "badge": "VG",
    "ingredients": [
      "Pineapple",
      "Coconut",
      "Banana",
      "Apple juice"
    ],
    "nutrition": {
      "protein": "31g",
      "carbohydrates": "46g",
      "calories": "378 kcal"
    }
  },
  {
    "id": "rubby-antioxidant-blend",
    "name": "Rubby Antioxidant Blend",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "A deep ruby blend of antioxidant-rich fruits and berries",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-ruby-antioxydont-blind.webp",
    "badge": "VG",
    "ingredients": [
      "Prunes",
      "Activated charcoal",
      "Blueberry",
      "Blackberry",
      "Blackcurrant",
      "Beetroot",
      "Cherry fruit",
      "Apple juice"
    ],
    "nutrition": {
      "protein": "2g",
      "carbohydrates": "35g",
      "calories": "137 kcal"
    }
  },
  {
    "id": "strawberry-fusion",
    "name": "Strawberry Fusion",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Strawberries and banana blended into a bright fruit smoothie",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-srawberry-fusin.webp",
    "badge": "VG",
    "ingredients": [
      "Strawberry",
      "Mango",
      "Raspberry",
      "Banana",
      "Beetroot",
      "Apple juice"
    ],
    "nutrition": {
      "protein": "35g",
      "carbohydrates": "74g",
      "calories": "461 kcal"
    }
  },
  {
    "id": "smoothies-build-your-own",
    "name": "Build Your Own",
    "categorySlug": "smoothies",
    "subcategory": "Smoothies",
    "sourceCategory": "Smoothies",
    "description": "Choose your preferred ingredients and create your own smoothie",
    "price": 32,
    "currency": "AED",
    "image": "/images/menu/smoothie-build-your-own.webp",
    "ingredients": [
      "Type in the comment area your choice of three selected fruits"
    ]
  },
  {
    "id": "carrot",
    "name": "Carrot",
    "categorySlug": "fresh-juices",
    "subcategory": "Cold Press",
    "sourceCategory": "Fresh Juices",
    "description": "Freshly pressed carrot juice served chilled",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/juice-carrot.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh carrot juice"
    ],
    "nutrition": {
      "protein": "2g",
      "carbohydrates": "23g",
      "calories": "103 kcal"
    }
  },
  {
    "id": "green-apple",
    "name": "Green Apple",
    "categorySlug": "fresh-juices",
    "subcategory": "Cold Press",
    "sourceCategory": "Fresh Juices",
    "description": "Crisp green apples pressed fresh to order",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/juice-green-apple.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh green apple juice"
    ],
    "nutrition": {
      "protein": "2g",
      "carbohydrates": "52g",
      "calories": "175 kcal"
    }
  },
  {
    "id": "orange",
    "name": "Orange",
    "categorySlug": "fresh-juices",
    "subcategory": "Cold Press",
    "sourceCategory": "Fresh Juices",
    "description": "Freshly pressed orange juice served chilled",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/juice-orange.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh orange juice"
    ],
    "nutrition": {
      "protein": "2g",
      "carbohydrates": "26g",
      "calories": "168 kcal"
    }
  },
  {
    "id": "watermelon",
    "name": "Watermelon",
    "categorySlug": "fresh-juices",
    "subcategory": "Cold Press",
    "sourceCategory": "Fresh Juices",
    "description": "Fresh watermelon juice served over ice",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/juice-watermelon.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh watermelon juice"
    ],
    "nutrition": {
      "protein": "4g",
      "carbohydrates": "46g",
      "calories": "180 kcal"
    }
  },
  {
    "id": "fresh-mint-lemonade",
    "name": "Fresh Mint Lemonade",
    "categorySlug": "fresh-juices",
    "subcategory": "Mocktails",
    "sourceCategory": "Mocktails",
    "description": "Fresh lemon and mint blended into a bright, cooling drink",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/mocktail-fresh-mint-lemonade.webp",
    "badge": "VG",
    "ingredients": [
      "Mint",
      "Lemon",
      "Sugar"
    ],
    "nutrition": {
      "protein": "1g",
      "carbohydrates": "39g",
      "calories": "156 kcal"
    }
  },
  {
    "id": "immunity-booster",
    "name": "Immunity Booster",
    "categorySlug": "fresh-juices",
    "subcategory": "Mocktails",
    "sourceCategory": "Mocktails",
    "description": "A vibrant citrus blend made for a refreshing lift",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/mocktail-immunity-booster.webp",
    "badge": "VG",
    "ingredients": [
      "Carrot",
      "Ginger",
      "Green apple"
    ],
    "nutrition": {
      "protein": "3g",
      "carbohydrates": "65g",
      "calories": "258 kcal"
    }
  },
  {
    "id": "incredible-hulk",
    "name": "Incredible Hulk",
    "categorySlug": "fresh-juices",
    "subcategory": "Mocktails",
    "sourceCategory": "Mocktails",
    "description": "A bold green wellness blend served chilled",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/mocktail-incredible-hulk.webp",
    "badge": "VG",
    "ingredients": [
      "Green apple",
      "Ginger",
      "Pineapple",
      "Passion fruit",
      "Green spirulina powder"
    ],
    "nutrition": {
      "protein": "5g",
      "carbohydrates": "56g",
      "calories": "214 kcal"
    }
  },
  {
    "id": "the-shield",
    "name": "The Shield",
    "categorySlug": "fresh-juices",
    "subcategory": "Mocktails",
    "sourceCategory": "Mocktails",
    "description": "A smooth, refreshing signature wellness blend",
    "price": 24,
    "currency": "AED",
    "image": "/images/menu/mocktail-the-shield.webp",
    "badge": "VG",
    "ingredients": [
      "Green apple",
      "Ginger",
      "Pineapple",
      "Turmeric",
      "Black pepper"
    ],
    "nutrition": {
      "protein": "1g",
      "carbohydrates": "58g",
      "calories": "230 kcal"
    }
  },
  {
    "id": "ginger-iced-tea",
    "name": "Ginger Iced Tea",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Iced Teas",
    "sourceCategory": "Cold Beverages",
    "description": "Chilled tea infused with bright, warming ginger",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/cold-ginger-ice-tea.webp",
    "badge": "VG",
    "ingredients": [
      "Pre-made fruit tea",
      "Fresh ginger and lemon",
      "Honey"
    ],
    "size": "14 oz"
  },
  {
    "id": "passion-fruit-iced-tea",
    "name": "Passion Fruit Iced Tea",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Iced Teas",
    "sourceCategory": "Cold Beverages",
    "description": "Chilled tea brightened with tropical passion fruit",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/cold-passion-fruit-ice-tea.webp",
    "badge": "VG",
    "ingredients": [
      "Pre-made fruit tea",
      "Passion syrup",
      "Fresh passion fruit and lemon"
    ],
    "size": "14 oz"
  },
  {
    "id": "peach-iced-tea",
    "name": "Peach Iced Tea",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Iced Teas",
    "sourceCategory": "Cold Beverages",
    "description": "Smooth chilled tea with ripe peach flavour",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/cold-peach-ice-tea.webp",
    "badge": "VG",
    "ingredients": [
      "Pre-made fruit tea and lemon",
      "Peach syrup and ice cubes"
    ],
    "size": "14 oz"
  },
  {
    "id": "blue-lagoon-mojito",
    "name": "Blue Lagoon Mojito",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Mojitos",
    "sourceCategory": "Cold Beverages",
    "description": "A bright citrus-mint cooler with sparkling blue lagoon flavour",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/cold-blue-lagoon-mojito.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh mint & lemon",
      "Blue Lagoon syrup"
    ],
    "size": "14 oz"
  },
  {
    "id": "blueberry-mojito",
    "name": "Blueberry Mojito",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Mojitos",
    "sourceCategory": "Cold Beverages",
    "description": "Blueberry, fresh mint, citrus and sparkling soda",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/cold-blueberry-mojito.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh mint, lemon & blueberry",
      "Blueberry syrup"
    ],
    "size": "14 oz"
  },
  {
    "id": "strawberry-mojito",
    "name": "Strawberry Mojito",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Mojitos",
    "sourceCategory": "Cold Beverages",
    "description": "Strawberry, fresh mint, lime and sparkling soda",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/cold-strawberry-mojito.webp",
    "badge": "VG"
  },
  {
    "id": "classic-mojito",
    "name": "Classic Mojito",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Mojitos",
    "sourceCategory": "Cold Beverages",
    "description": "Fresh lime, mint and sparkling soda",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/cold-classic-mojito.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh mint and lemon",
      "Mint mojito syrup"
    ],
    "size": "14 oz"
  },
  {
    "id": "passion-fruit-mojito",
    "name": "Passion Fruit Mojito",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Mojitos",
    "sourceCategory": "Cold Beverages",
    "description": "Passion fruit, fresh mint, lime and sparkling soda",
    "price": 25,
    "currency": "AED",
    "image": "/images/menu/cold-passion-fruit-mojito.webp",
    "badge": "VG",
    "ingredients": [
      "Fresh mint, lemon & passion fruit",
      "Passion syrup"
    ],
    "size": "14 oz"
  },
  {
    "id": "evian-water",
    "name": "Evian Water",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Refreshing Drinks",
    "sourceCategory": "Cold Beverages",
    "description": "Natural mineral water from the French Alps",
    "price": 12,
    "currency": "AED",
    "image": "/images/menu/cold-evian-water.webp",
    "badge": "VG"
  },
  {
    "id": "vitamin-well-upgrade",
    "name": "Vitamin Well Upgrade",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Refreshing Drinks",
    "sourceCategory": "Cold Beverages",
    "description": "Lemon-cactus vitamin drink with magnesium and zinc",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/cold-vitamin-well-upgrade.webp",
    "badge": "VG"
  },
  {
    "id": "c4-energy-drink",
    "name": "C4 Energy Drink",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Refreshing Drinks",
    "sourceCategory": "Cold Beverages",
    "description": "Zero-sugar performance energy drink",
    "price": 20,
    "currency": "AED",
    "image": "/images/menu/cold-c4-energy-drink.webp",
    "badge": "VG"
  },
  {
    "id": "perrier-sparkling-water",
    "name": "Perrier Sparkling Water",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Refreshing Drinks",
    "sourceCategory": "Cold Beverages",
    "description": "Classic Perrier natural sparkling mineral water",
    "price": 12,
    "currency": "AED",
    "image": "/images/menu/cold-perrier-bottle.webp",
    "badge": "VG"
  },
  {
    "id": "perrier-sparkling-water-with-lemon",
    "name": "Perrier Sparkling Water with Lemon",
    "categorySlug": "refreshing-drinks",
    "subcategory": "Refreshing Drinks",
    "sourceCategory": "Cold Beverages",
    "description": "Perrier sparkling water served over ice with lemon",
    "price": 12,
    "currency": "AED",
    "image": "/images/menu/cold-perrier-glass.webp",
    "badge": "VG"
  },
  {
    "id": "beef-pastrami",
    "name": "Beef Pastrami",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Beef pastrami, melted cheese, lettuce and onion",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-beef-pastrami-new.webp",
    "ingredients": [
      "Emmental cheese",
      "Beef pastrami",
      "Caramelized onions",
      "Lettuce",
      "Bread"
    ],
    "nutrition": {
      "protein": "56.5g",
      "carbohydrates": "64g",
      "calories": "759 kcal"
    }
  },
  {
    "id": "chickado",
    "name": "Chickado",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Chicken, avocado, tomato, cucumber and creamy dressing",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-chickado-new.webp",
    "ingredients": [
      "Mozzarella cheese",
      "Chicken mousse",
      "Cucumber",
      "Tomato",
      "Avocado",
      "Bread"
    ],
    "nutrition": {
      "protein": "60g",
      "carbohydrates": "44.4g",
      "calories": "1,261 kcal"
    }
  },
  {
    "id": "halloumi-avocado",
    "name": "Halloumi Avocado",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Halloumi, avocado, cucumber and tomato",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-halloumi-avocado-new.webp",
    "badge": "V",
    "ingredients": [
      "Grilled halloumi cheese",
      "Avocado sauce",
      "Tomato",
      "Cucumber",
      "Bread"
    ],
    "nutrition": {
      "protein": "35g",
      "carbohydrates": "51g",
      "calories": "804 kcal"
    }
  },
  {
    "id": "halloumi-pesto",
    "name": "Halloumi Pesto",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Halloumi, pesto, cucumber and tomato",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-halloumi-pesto-new.webp",
    "badge": "V",
    "ingredients": [
      "Grilled halloumi cheese",
      "Pesto sauce",
      "Tomato",
      "Cucumber",
      "Bread"
    ],
    "nutrition": {
      "protein": "43g",
      "carbohydrates": "89g",
      "calories": "985 kcal"
    }
  },
  {
    "id": "labneh",
    "name": "Labneh",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Labneh, cucumber, tomato, olives and greens",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-labneh-new.webp",
    "badge": "V",
    "ingredients": [
      "Labneh cheese",
      "Sliced green olives",
      "Olive oil",
      "Tomato",
      "Cucumber",
      "Bread"
    ],
    "nutrition": {
      "protein": "11g",
      "carbohydrates": "57g",
      "calories": "595 kcal"
    }
  },
  {
    "id": "melted-cheese",
    "name": "Melted Cheese",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Warm melted cheese and tomato",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-melted-cheese-new.webp",
    "badge": "V",
    "ingredients": [
      "Cheddar and Emmental cheese",
      "Tomato",
      "Bread"
    ],
    "nutrition": {
      "protein": "49g",
      "carbohydrates": "30g",
      "calories": "844 kcal"
    }
  },
  {
    "id": "smoked-salmon",
    "name": "Smoked Salmon",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Smoked salmon, cucumber and cream cheese",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-smoked-salmon-new.webp",
    "ingredients": [
      "Philadelphia mix",
      "Smoked salmon",
      "Cucumber",
      "Tomato",
      "Bread"
    ],
    "nutrition": {
      "protein": "20g",
      "carbohydrates": "9g",
      "calories": "467 kcal"
    }
  },
  {
    "id": "smoked-turkey",
    "name": "Smoked Turkey",
    "categorySlug": "sandwiches",
    "subcategory": "Sandwiches",
    "sourceCategory": "Sandwiches",
    "description": "Smoked turkey, melted cheese, tomato and pesto",
    "price": 38,
    "currency": "AED",
    "image": "/images/menu/sandwich-smoked-turkey-new.webp",
    "ingredients": [
      "Mozzarella cheese",
      "Smoked turkey",
      "Pesto sauce",
      "Tomatoes",
      "Bread"
    ],
    "nutrition": {
      "protein": "55g",
      "carbohydrates": "60g",
      "calories": "888 kcal"
    }
  }
];

const options = (rows: [string, number][]) => rows.map(([name, extraPrice]) => ({ name, extraPrice }));
/** Drink customisation, extra price in AED. */
export const drinkOptions = {
  beans: options([["Brazil",0],["Honduras",2],["El Salvador",3],["Hamasho",4],["Decaf (Colombia)",4]]),
  milk: options([["Fresh Milk",0],["Oat Milk",5],["Almond Milk",5],["Coconut Milk",5]]),
  syrup: options([["None",0],["Caramel",5],["Hazelnut",5],["Vanilla",5],["Pistachio",5]]),
};
