# Lokala Coffee

Website konsep coffee shop dummy **lokala coffee** — brand plesetan dengan style biru-emas, terinspirasi dari @lokaleid. Bukan situs resmi brand mana pun.

Live: https://lokala-coffee.vercel.app

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:4321

## Build

```bash
npm run build
npm run preview
```

## Struktur

```
src/
  components/   Header, Hero, Story, SignatureShop, MenuClub, Footer, BagDrawer
  data/         site, drinks, menu
  layouts/      BaseLayout
  pages/        index, privacy, terms
  scripts/      main.ts (menu, keranjang, pemilih menu)
  styles/       global.css
public/
  images/       brand, drinks, hero (SVG)
  favicon.svg
```

Stack: Astro 5 (static) + TypeScript + CSS modern. Font dari Google Fonts.
