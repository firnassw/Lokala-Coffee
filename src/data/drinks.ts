export type DrinkId = "kopi-susu-kala" | "signature-macchiato" | "red-velvet";

export interface Drink {
  id: DrinkId;
  name: string;
  shortLabel: string;
  kicker: string;
  line: string;
  notes: string;
  taste: readonly string[];
  intensity: number;
  price: number;
  priceLabel: string;
  size: string;
  surfaceColor: string;
  dotColor: string;
  image: string;
  alt: string;
  pairings: readonly string[];
}

export const drinks: readonly Drink[] = [
  {
    id: "kopi-susu-kala",
    name: "Kopi Susu Kala",
    shortLabel: "Kopi Susu Kala",
    kicker: "MENU ANDALAN NO. 1",
    line: "Lebih bold, lebih creamy — buat merayakan momen kecil.",
    notes: "Espresso + susu premium + gula aren",
    taste: ["Bold", "Creamy", "Gula Aren"],
    intensity: 4,
    price: 22000,
    priceLabel: "22K",
    size: "Reguler",
    surfaceColor: "#8FD0EE",
    dotColor: "#0096D6",
    image: "/images/drinks/kopi-susu-kala.svg",
    alt: "Kopi Susu Kala lokala, creamy dengan gula aren",
    pairings: ["Bread Series", "Pastry", "Nugas"],
  },
  {
    id: "signature-macchiato",
    name: "Signature Macchiato",
    shortLabel: "Macchiato",
    kicker: "MENU ANDALAN NO. 2",
    line: "Foam lembut di atas, kopi berani di bawah.",
    notes: "Espresso + susu + foam macchiato khas lokala",
    taste: ["Lembut", "Creamy", "Bold"],
    intensity: 3,
    price: 20000,
    priceLabel: "20K",
    size: "Reguler",
    surfaceColor: "#BFE3F5",
    dotColor: "#7FC8E8",
    image: "/images/drinks/signature-macchiato.svg",
    alt: "Signature Macchiato lokala dengan foam lembut",
    pairings: ["Bread Series", "Ngobrol", "Kerja"],
  },
  {
    id: "red-velvet",
    name: "Red Velvet",
    shortLabel: "Red Velvet",
    kicker: "MENU ANDALAN NO. 3",
    line: "Merah segar, susu creamy, nonkopi yang tetap seru.",
    notes: "Red velvet + susu segar + es batu",
    taste: ["Segar", "Creamy", "Manis"],
    intensity: 1,
    price: 20000,
    priceLabel: "20K",
    size: "Reguler",
    surfaceColor: "#F6D9A8",
    dotColor: "#E8A33D",
    image: "/images/drinks/red-velvet.svg",
    alt: "Red Velvet lokala, merah segar dengan susu creamy",
    pairings: ["Pastry", "Foto dulu", "Teman"],
  },
];

/** Formats an IDR integer price into Indonesian Rupiah display text. */
export function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}
