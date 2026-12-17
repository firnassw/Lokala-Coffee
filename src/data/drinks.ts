export interface Drink {
  id: string;
  name: string;
  price: number;
  image: string;
  alt: string;
}

export const drinks: Drink[] = [
  { id: "kopi-susu-kala", name: "Kopi Susu Kala", price: 22000, image: "/images/drinks/kopi-susu-kala.svg", alt: "Kopi Susu Kala lokala, creamy dengan gula aren" },
  { id: "signature-macchiato", name: "Signature Macchiato", price: 20000, image: "/images/drinks/signature-macchiato.svg", alt: "Signature Macchiato lokala dengan foam lembut" },
  { id: "red-velvet", name: "Red Velvet", price: 24000, image: "/images/drinks/red-velvet.svg", alt: "Red Velvet lokala, merah segar dengan susu creamy" },
];
