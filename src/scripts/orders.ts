import { duo, products, type ProductId } from "../data/menu";

export const MAX_QTY = 12;
const storageKey = "lokala-bag-v2";

export interface Options {
  temperature: string;
  sugar: string;
  ice: string;
  shot: boolean;
  foam: boolean;
  note: string;
}

export interface Line {
  product: (typeof products)[number];
  options: Options;
  quantity: number;
}

export function normalize(id: ProductId, input: Partial<Options> = {}): Options {
  const drink = id !== "bread-series" && id !== duo.id;
  const hot = drink && input.temperature === "Hot";
  return {
    temperature: hot ? "Hot" : "Iced",
    sugar: drink && (input.sugar === "Less Sugar" || input.sugar === "No Sugar") ? input.sugar : "Normal",
    ice: drink && !hot && (input.ice === "Less Ice" || input.ice === "No Ice") ? input.ice : "Normal",
    shot: drink && input.shot === true,
    foam: drink && input.foam === true,
    note: typeof input.note === "string" ? input.note.trim().slice(0, 120) : "",
  };
}

export function unitPrice(price: number, options: Options) {
  return price + (options.shot ? 5000 : 0) + (options.foam ? 4000 : 0);
}

export function describe({ product, options }: Line) {
  const parts = [product.size];
  if (product.id !== "bread-series") {
    parts.push(options.temperature, options.sugar === "Normal" ? "Gula normal" : options.sugar);
    if (options.temperature === "Iced") parts.push(options.ice === "Normal" ? "Es normal" : options.ice);
    if (options.shot) parts.push("Espresso shot");
    if (options.foam) parts.push("Extra foam");
  }
  if (options.note) parts.push(options.note);
  return parts.join(" · ");
}

export function loadBag(): Line[] {
  const lines: Line[] = [];
  try {
    const raw = sessionStorage.getItem(storageKey);
    const previous = raw ? null : JSON.parse(sessionStorage.getItem("lokala-bag-v1") ?? "{}");
    const saved = raw ? JSON.parse(raw) : products.map(({ id }) => ({ id, quantity: previous?.[id] }));
    if (!Array.isArray(saved)) return lines;
    for (const entry of saved) {
      const product = products.find(({ id }) => id === entry?.id);
      if (!product || !Number.isFinite(entry.quantity) || entry.quantity < 1) continue;
      lines.push({
        product,
        options: normalize(product.id, entry.options ?? {}),
        quantity: Math.min(MAX_QTY, Math.trunc(entry.quantity)),
      });
    }
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return lines;
}

export function saveBag(lines: Line[]) {
  try {
    const saved = lines.map(({ product, quantity, options }) => ({ id: product.id, quantity, options }));
    sessionStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // Keep the in-memory cart usable.
  }
}
