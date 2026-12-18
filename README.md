<h1 align="center">Lokala Coffee</h1>

<p align="center">
  <strong>Menemani harimu, dari memilih kopi sampai meracik pesanan.</strong><br />
  Website konsep kedai kopi di Bandung yang dibangun dengan Astro 5, TypeScript, dan CSS.
</p>

<p align="center">
  <a href="https://lokala-coffee.vercel.app/"><strong>Buka demo</strong></a> ·
  <a href="#coba-pesan">Coba pesan</a> ·
  <a href="#jalankan-secara-lokal">Jalankan secara lokal</a>
</p>

<p align="center">
  <img src="public/images/cerita/kedai.webp" width="32%" alt="Tampak depan kedai Lokala" />
  <img src="public/images/teman/berdua.webp" width="32%" alt="Dua gelas Kopi Susu Kala dalam Paket Berdua" />
  <img src="public/images/cerita/suasana.webp" width="32%" alt="Suasana di dalam kedai Lokala" />
</p>

Lokala memadukan cerita kedai dengan pengalaman memesan kopi di ponsel dan desktop. Pengunjung bisa menjelajahi sembilan pilihan menu, mengatur racikan, lalu melihat perubahan harga sebelum checkout.

## Coba pesan

1. Buka [daftar menu](https://lokala-coffee.vercel.app/#menu) dan pilih kategori **Coffee**, **Non-Coffee**, **Macchiato**, atau **Bakery**.
2. Pilih minuman dan sesuaikan suhu, gula, es, atau tambahan yang tersedia. Coba tambahkan minuman yang sama dengan dua racikan berbeda.
3. Buka keranjang untuk memeriksa tiap racikan dan mengubah jumlahnya. Isi keranjang tetap tersedia saat halaman dimuat ulang di tab yang sama.
4. Pilih **Dine In** atau **Take Away** dan selesaikan simulasi checkout.

**Coba juga [Paket Berdua](https://lokala-coffee.vercel.app/#promo).** Dua Kopi Susu Kala seharga Rp35.000 bisa langsung masuk keranjang. Jika hanya paket ini yang dipesan, kode `LOKALA10` memotong Rp3.500 sehingga totalnya **Rp31.500**.

> Lokala adalah proyek portofolio independen yang terinspirasi dari @lokaleid. Lokasi, jam buka, dan testimoni merupakan contoh. Checkout berjalan di browser tanpa mengirim pesanan ke kedai atau memproses pembayaran.

## Jalankan secara lokal

Siapkan **Node.js 20 atau lebih baru** dan **npm**.

```bash
git clone https://github.com/firnassw/Lokala-Coffee.git
cd Lokala-Coffee
npm ci
npm run dev
```

Buka [localhost:4321](http://localhost:4321) atau alamat yang ditampilkan terminal.

| Perintah | Fungsi |
| --- | --- |
| `npm run check` | Memeriksa berkas Astro dan tipe TypeScript |
| `npm run build` | Menghasilkan situs statis di folder `dist/` |
| `npm run preview` | Meninjau hasil build secara lokal |

## Panduan kode

Astro menghasilkan halaman statis. TypeScript menangani interaksi di browser, termasuk kustomisasi, perhitungan harga, dan penyimpanan keranjang di `sessionStorage`.

| Yang ingin diubah | Lokasi |
| --- | --- |
| Identitas dan deskripsi kedai | [site.ts](src/data/site.ts) |
| Menu, kategori, harga, dan paket promo | [menu.ts](src/data/menu.ts) dan [drinks.ts](src/data/drinks.ts) |
| Urutan bagian beranda dan tampilan tiap bagian | [index.astro](src/pages/index.astro) dan [components/](src/components/) |
| Aturan racikan, harga tambahan, dan penyimpanan keranjang | [orders.ts](src/scripts/orders.ts) |
| Interaksi menu, kode promo, dan checkout | [main.ts](src/scripts/main.ts) |
| Warna, tipografi, dan aset visual | [global.css](src/styles/global.css) dan [images/](public/images/) |
