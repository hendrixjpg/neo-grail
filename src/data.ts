import { Product, Review } from './types';

// Let's import our custom generated images. Since typescript will resolve these as paths, we can write them directly as strings.
export const HERO_IMAGE = "/src/assets/images/streetwear_hero_banner_1782843462845.jpg";
export const CYBER_MINIMALIST_IMAGE = "/src/assets/images/cyber_minimalist_collection_1782843476288.jpg";
export const HEAVYWEIGHT_STREETWEAR_IMAGE = "/src/assets/images/heavyweight_streetwear_collection_1782843489503.jpg";

export const SAMPLE_REVIEWS: Review[] = [
  {
    id: "r1",
    author: "Zev K.",
    rating: 5,
    date: "2026-06-25",
    comment: "The drape on this is insane. Super heavy cotton, fits oversized exactly how I wanted. Definitely a grail piece.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "r2",
    author: "Taya R.",
    rating: 5,
    date: "2026-06-22",
    comment: "Very tactical and functional. The water-resistance on the nylon is top tier. 10/10 would cop again.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "r3",
    author: "Kai S.",
    rating: 4,
    date: "2026-06-18",
    comment: "Sickest hoodie in my collection. Heavyweight and thick hood. The metal hardware is surprisingly robust.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80"
  }
];

export const PRODUCTS: Product[] = [];

export const SEED_PRODUCTS: Product[] = [
  {
    id: "cyber-hoodie",
    name: "CYBERPUNK SLATE REFLECTIVE HOODIE",
    price: 145,
    originalPrice: 180,
    rating: 4.9,
    reviewCount: 124,
    images: [
      CYBER_MINIMALIST_IMAGE,
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Outerwear",
    description: "An ultra-heavyweight (450 GSM) French Terry hoodie with reflective structural line detail and custom metallic toggle pull-tabs. Part of our Cyber Minimalist collection.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Slate Grey", value: "#475569" },
      { name: "Midnight Black", value: "#0f172a" },
      { name: "Cyber White", value: "#f8fafc" }
    ],
    details: [
      "450 GSM French Terry 100% premium combed cotton",
      "Reflective piping along sleeves and spine",
      "Kangaroo pocket with hidden technical zippers",
      "Branded zinc alloy hardware",
      "Made in Portugal"
    ],
    tags: ["CYBERPUNK", "HEAVYWEIGHT", "BEST SELLER"],
    inStock: true,
    isTrending: true,
    isBestSeller: true,
    reviews: [
      {
        id: "ch1",
        author: "Neo.V",
        rating: 5,
        date: "2026-06-29",
        comment: "The weight of this hoodie is unbelievable. It holds its structured boxy shape perfectly. The reflective details pop so well under city lights.",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80"
      },
      ...SAMPLE_REVIEWS
    ]
  },
  {
    id: "heavyweight-essentials",
    name: "GRAIL HEAVYWEIGHT DISTRESSED HOODIE",
    price: 160,
    rating: 4.8,
    reviewCount: 92,
    images: [
      HEAVYWEIGHT_STREETWEAR_IMAGE,
      "https://images.unsplash.com/photo-1609743522653-52354461eb27?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Outerwear",
    description: "Hand-distressed vintage heavy drape fleece hoodie featuring subtle paint splatters and drop-shoulder relaxed silhouette for that quintessential premium street style.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Vintage Black", value: "#18181b" },
      { name: "Faded Olive", value: "#3f4238" },
      { name: "Carbon Grey", value: "#27272a" }
    ],
    details: [
      "500 GSM loopback organic cotton",
      "Individually hand-distressed at hem, cuffs, and collar",
      "Drop-shoulder boxy silhouette",
      "No drawstrings for a clean minimalist look",
      "Pre-shrunk for maximum durability"
    ],
    tags: ["STREETWEAR", "VINTAGE", "NEW"],
    inStock: true,
    isNew: true,
    reviews: [
      {
        id: "hw1",
        author: "Sasha M.",
        rating: 5,
        date: "2026-06-27",
        comment: "This is the holy grail. Hands down. The distressing isn't tacky at all, looks super high end like Balenciaga or Yeezy.",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80"
      },
      ...SAMPLE_REVIEWS
    ]
  },
  {
    id: "tactical-cargo-pant",
    name: "NEO-UTILITY STRUCTURAL CARGO PANTS",
    price: 135,
    originalPrice: 155,
    rating: 4.7,
    reviewCount: 78,
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1517423568366-8b83523034fd?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Pants",
    description: "Constructed with water-repellent Japanese ripstop nylon, featuring 8 tactical pocket systems, articulated knees, and multi-strap utility harness hooks.",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Obsidian Black", value: "#09090b" },
      { name: "Military Olive", value: "#2e3124" },
      { name: "Stone Sand", value: "#78716c" }
    ],
    details: [
      "Japanese ripstop water-resistant tech fabric",
      "8-pocket configuration with snap button security",
      "Articulated knees for full mobility",
      "Removable dynamic styling straps",
      "Toggle-adjustable ankle cuffs for straight or jogger fit"
    ],
    tags: ["TECHWEAR", "UTILITY", "BEST SELLER"],
    inStock: true,
    isBestSeller: true,
    reviews: SAMPLE_REVIEWS
  },
  {
    id: "cyber-refractor-sunglasses",
    name: "REFRACTIVE V.1 BIO-ACETATE SHADES",
    price: 85,
    rating: 4.9,
    reviewCount: 142,
    images: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Accessories",
    description: "Monolithic, wrap-around high-fashion sunglasses crafted from sustainable bio-acetate. Outfitted with Category 3 dark lenses and UV400 shield.",
    sizes: ["One Size"],
    colors: [
      { name: "Clear Neon Green", value: "#22c55e" },
      { name: "Gloss Obsidian", value: "#09090b" },
      { name: "Liquid Chrome", value: "#94a3b8" }
    ],
    details: [
      "Eco-friendly sustainable bio-acetate frame",
      "100% UVA/UVB protection (UV400)",
      "High impact and scratch-resistant polycarbonate lens",
      "Cyber wrap-around athletic profile",
      "Includes silver metallic puff carry pouch"
    ],
    tags: ["ACCESSORY", "SHADES", "TRENDING"],
    inStock: true,
    isTrending: true,
    reviews: SAMPLE_REVIEWS
  },
  {
    id: "brutalist-combat-boot",
    name: "BRUTALIST VULCANIZED COMBAT BOOTS",
    price: 240,
    originalPrice: 280,
    rating: 4.6,
    reviewCount: 34,
    images: [
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Footwear",
    description: "High-top combat boot built from vulcanized water-repellent full-grain leather and tactical canvas. Elevated by an architectural 2-inch platform tread sole.",
    sizes: ["8", "9", "10", "11", "12"],
    colors: [
      { name: "Pitch Black", value: "#020202" },
      { name: "Chalk Ash", value: "#e2e8f0" }
    ],
    details: [
      "Full-grain calfskin leather and ballistic nylon canvas mesh",
      "Exaggerated brutalist rubber platform tread sole",
      "Heavy duty lateral YKK metallic zip closure",
      "Steel-toe interior reinforcement",
      "Removable ergonomic shock-absorption sole insert"
    ],
    tags: ["FOOTWEAR", "BRUTALIST", "PREMIUM"],
    inStock: true,
    isNew: true,
    reviews: SAMPLE_REVIEWS
  },
  {
    id: "acid-wash-boxy-tee",
    name: "HEAVY DRAPE ACID WASH TEE",
    price: 65,
    rating: 4.8,
    reviewCount: 205,
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Tops",
    description: "An authentic acid-washed heavyweight jersey tee designed with a boxy oversized cut, drop shoulders, and thick 1.25-inch tight crewneck collar.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Acid Charcoal", value: "#334155" },
      { name: "Acid Olive", value: "#4d5340" },
      { name: "Acid Plum", value: "#473b4d" }
    ],
    details: [
      "300 GSM combed ringspun premium cotton",
      "Authentic chemical wash for vintage fade pattern",
      "Preshrunk and garment dyed",
      "Ribbed tight mock-neck collar (1.25-inch height)",
      "Double-needle stitched cuffs and hem"
    ],
    tags: ["TOPS", "ESSENTIAL", "TRENDING"],
    inStock: true,
    isTrending: true,
    reviews: SAMPLE_REVIEWS
  },
  {
    id: "puffer-vest-void",
    name: "VOID INSULATED MATTE PUFFER VEST",
    price: 150,
    originalPrice: 195,
    rating: 4.8,
    reviewCount: 63,
    images: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Outerwear",
    description: "Matte-finish high loft water-resistant puffer vest insulated with recycled eco-down. Designed with clean invisible zip lines and a dramatic high-neck funnel collar.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Matte Black", value: "#121214" },
      { name: "Liquid Silver", value: "#cbd5e1" },
      { name: "Volt Green", value: "#84cc16" }
    ],
    details: [
      "Water-resistant Japanese matte micro-ripstop shell",
      "Recycled synthetic down cluster insulation (700 Fill Power equivalent)",
      "High funnel-neck collar with integrated chin guard",
      "Adjustable bungee drawcord hem",
      "Inner chest security pocket with headphones cable pass-through"
    ],
    tags: ["OUTERWEAR", "MATTE", "BEST SELLER"],
    inStock: true,
    isBestSeller: true,
    reviews: SAMPLE_REVIEWS
  },
  {
    id: "utility-crossbody-bag",
    name: "X-PAC URBAN UTILITY CROSSBODY BAG",
    price: 75,
    rating: 4.7,
    reviewCount: 51,
    images: [
      "https://images.unsplash.com/photo-1576871337622-98d48d4353d0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80"
    ],
    category: "Accessories",
    description: "Ultra durable crossbody belt bag crafted from X-Pac laminated sailcloth. Completely waterproof zippers, fidlock magnetic buckle, and modular attachment loop rails.",
    sizes: ["One Size"],
    colors: [
      { name: "Stealth Black", value: "#1c1917" },
      { name: "Alpine White", value: "#f1f5f9" }
    ],
    details: [
      "Authentic X-Pac VX21 rugged sailcloth fabric",
      "German-engineered Fidlock V-Buckle quick release magnetic lock",
      "YKK AquaGuard weather-resistant zipper tracks",
      "Tactical webbing loop rails for modular pouches",
      "Breathable rear spacer mesh pad"
    ],
    tags: ["UTILITY", "BAGS", "NEW"],
    inStock: true,
    isNew: true,
    reviews: SAMPLE_REVIEWS
  }
];

export const CATEGORIES = ["All", "Outerwear", "Tops", "Pants", "Footwear", "Accessories"];
export const SIZES = ["All", "XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "One Size"];
export const COLORS = [
  { name: "All", value: "transparent" },
  { name: "Black", value: "#000000" },
  { name: "Slate", value: "#475569" },
  { name: "Carbon/Grey", value: "#27272a" },
  { name: "White/Slate", value: "#e2e8f0" },
  { name: "Olive", value: "#3f4238" },
  { name: "Neon Green/Volt", value: "#22c55e" },
  { name: "Silver/Chrome", value: "#cbd5e1" }
];
