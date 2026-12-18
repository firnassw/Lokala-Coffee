import { drinks, type DrinkId } from "./drinks";

export interface NavLink {
  label: string;
  href: string;
  image: string;
  width: number;
  height: number;
}

export interface ClubStep {
  title: string;
  body: string;
}

export const categories = ["Semua", "Coffee", "Non-Coffee", "Macchiato", "Bakery"] as const;

export interface ClubItem {
  category: (typeof categories)[number];
  id: string;
  title: string;
  drinkId: DrinkId;
  price: number;
  image: string;
  tagline: string;
  caption: string;
  size: string;
  ingredients: readonly string[];
  steps: readonly ClubStep[];
}

export const navLinks: readonly NavLink[] = [
  {
    label: "Cerita kami",
    href: "/#cerita",
    image: "/images/drinks/kopi-susu-kala.svg",
    width: 1000,
    height: 1250,
  },
  {
    label: "Menu andalan",
    href: "/#menu",
    image: "/images/drinks/signature-macchiato.svg",
    width: 1000,
    height: 1250,
  },
  {
    label: "Teman lokala",
    href: "/#club",
    image: "/images/hero/cup-trio.svg",
    width: 1000,
    height: 475,
  },
  {
    label: "Kontak",
    href: "/#kontak",
    image: "/images/drinks/red-velvet.svg",
    width: 1000,
    height: 1250,
  },
];

export const clubItems = [
  {
    id: "americano",
    title: "Americano",
    category: "Coffee",
    drinkId: "kopi-susu-kala",
    price: 18000,
    image: "/images/menu/americano.webp",
    tagline: "Hitam, dingin, jujur. Tanpa basa-basi.",
    caption: "Buat yang kopinya harus kopi.",
    size: "Reguler",
    ingredients: ["Double shot espresso arabika", "Air dingin", "Es batu kristal"],
    steps: [
      {
        title: "Extra shot",
        body: "Tambah shot kalau hari ini panjang. Kami nggak akan menghakimi.",
      },
      {
        title: "Level pahit",
        body: "Kurang nendang? Minta less water, rasanya langsung naik.",
      },
    ],
  },
  {
    id: "salty-foam-latte",
    title: "Salty Foam Caffe Latte",
    category: "Coffee",
    drinkId: "kopi-susu-kala",
    price: 24000,
    image: "/images/menu/salty-foam-latte.webp",
    tagline: "Foam gurih di atas latte lembut. Favorit #Temanlokala.",
    caption: "Gurih, lembut, nagih.",
    size: "Reguler",
    ingredients: [
      "Espresso arabika",
      "Susu segar",
      "Salty foam gurih",
      "Es batu kristal",
    ],
    steps: [
      {
        title: "Teguk langsung",
        body: "Minum langsung dari bibir cup biar gurihnya salty foam ketemu espresso duluan.",
      },
      {
        title: "Aduk belakangan",
        body: "Kalau mau rasa lebih menyatu, baru aduk perlahan setelah setengah cup.",
      },
    ],
  },
  {
    id: "bread-series",
    title: "Bread Series",
    category: "Bakery",
    drinkId: "kopi-susu-kala",
    price: 15000,
    image: "/images/menu/bread-series.webp",
    tagline: "Roti-roti buat teman ngopi harianmu.",
    caption: "Ngopi sambil ngemil, lebih hemat.",
    size: "1 pcs",
    ingredients: [
      "Roti panggang segar",
      "Isian manis dan gurih",
      "Pasangan kopi susu",
    ],
    steps: [
      {
        title: "Bread Combo",
        body: "Pasangkan dengan kopi favoritmu buat momen yang lebih lengkap.",
      },
    ],
  },
  {
    id: "kopi-susu-lokala",
    title: "Kopi Susu lokala",
    category: "Coffee",
    drinkId: "signature-macchiato",
    price: 22000,
    image: "/images/menu/kopi-susu-lokala.webp",
    tagline: "Kopi, susu premium, dan gula aren khas. Yang klasik, yang dicari.",
    caption: "Light, creamy, selalu pas.",
    size: "Reguler",
    ingredients: [
      "Espresso arabika",
      "Susu segar",
      "Sirup gula aren",
      "Es batu kristal",
    ],
    steps: [
      {
        title: "Aduk dulu",
        body: "Aduk 3–4 kali biar arennya menyatu rata.",
      },
    ],
  },
  {
    id: "choco-macchiato",
    title: "Choco Macchiato",
    category: "Macchiato",
    drinkId: "signature-macchiato",
    price: 23000,
    image: "/images/menu/choco-macchiato.webp",
    tagline: "Cokelat dan foam macchiato dalam satu cup.",
    caption: "Manisnya sopan, creamy-nya dapat.",
    size: "Reguler",
    ingredients: ["Cokelat", "Susu segar", "Foam macchiato", "Es batu"],
    steps: [
      {
        title: "Aduk dulu",
        body: "Aduk pelan biar cokelat dan foam-nya menyatu.",
      },
    ],
  },
  {
    id: "matcha-macchiato",
    title: "Matcha Macchiato",
    category: "Macchiato",
    drinkId: "signature-macchiato",
    price: 25000,
    image: "/images/menu/matcha-macchiato.webp",
    tagline: "Matcha segar ketemu foam lembut khas lokala.",
    caption: "Hijau tenang buat hari yang ramai.",
    size: "Reguler",
    ingredients: ["Matcha", "Susu segar", "Foam macchiato", "Es batu"],
    steps: [
      {
        title: "Less sugar",
        body: "Matcha-nya sudah enak tanpa banyak gula. Coba level manis 50%.",
      },
    ],
  },
  {
    id: "klepon-macchiato",
    title: "Klepon Macchiato",
    category: "Macchiato",
    drinkId: "red-velvet",
    price: 24000,
    image: "/images/menu/klepon-macchiato.webp",
    tagline: "Rasa klepon dalam cup: pandan, kelapa, gula aren.",
    caption: "Tradisi, tapi versi kekinian.",
    size: "Reguler",
    ingredients: [
      "Sirup pandan wangi",
      "Susu segar & kelapa",
      "Gula aren cair",
      "Foam macchiato & es batu",
    ],
    steps: [
      {
        title: "Aduk perlahan",
        body: "Biar aroma pandan, manis gula aren, dan gurihnya foam menyatu pas di tiap tegukan.",
      },
    ],
  },
  {
    id: "avocado-kopi-susu",
    title: "Avocado Kopi Susu",
    category: "Coffee",
    drinkId: "red-velvet",
    price: 28000,
    image: "/images/menu/avocado-kopi-susu.webp",
    tagline: "Kopi susu ketemu alpukat dan es krim. Dessert dalam cup.",
    caption: "Yang paling mengenyangkan.",
    size: "Reguler",
    ingredients: [
      "Espresso arabika",
      "Puree alpukat creamy",
      "Susu segar",
      "Topping es krim vanila",
    ],
    steps: [
      {
        title: "Nikmati bertahap",
        body: "Sendok dulu es krim dan alpukatnya, lalu aduk bareng espresso biar makin rich.",
      },
    ],
  },
  {
    id: "winter-mint",
    title: "Winter Mint Series",
    category: "Non-Coffee",
    drinkId: "red-velvet",
    price: 26000,
    image: "/images/menu/winter-mint.webp",
    tagline: "Duo cokelat dan mint, menu musiman lokala.",
    caption: "Dingin, manis, cuma musim ini.",
    size: "Reguler",
    ingredients: [
      "Cokelat bubuk premium",
      "Sirup peppermint segar",
      "Susu segar & foam",
      "Es batu kristal",
    ],
    steps: [
      {
        title: "Dingin lebih pas",
        body: "Sensasi mint dan cokelatnya paling keluar saat masih dingin. Aduk dulu sebelum minum.",
      },
    ],
  },
] as const satisfies readonly ClubItem[];

export const duo = {
  id: "paket-berdua",
  name: "Paket Berdua",
  size: "2 Kopi Susu Kala",
  price: 35000,
  image: "/images/teman/berdua.webp",
} as const;

export const products = [
  ...drinks,
  duo,
  ...clubItems.map(({ id, title, price, size, image }) => ({ id, name: title, price, size, image })),
];

export type ProductId = (typeof products)[number]["id"];
