import { drinks, formatRupiah, type Drink, type DrinkId } from "../data/drinks";
import { clubItems, duo, products, type ProductId } from "../data/menu";

import { loadBag, saveBag, describe, normalize, unitPrice, MAX_QTY } from "./orders";

const qs = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(selector);

const qsa = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(selector),
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const drinkById = new Map<DrinkId, Drink>(drinks.map((drink) => [drink.id, drink]));

/* ===== Topbar scroll state ===== */

const topbar = qs("[data-topbar]");
const updateTopbar = () => {
  topbar?.classList.toggle("scrolled", window.scrollY > 40);
};
window.addEventListener("scroll", updateTopbar, { passive: true });
updateTopbar();

/* ===== Scroll reveal ===== */

const revealTargets = qsa("[data-reveal]");
if (revealTargets.length > 0 && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.01, rootMargin: "0px 0px 45% 0px" },
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("in"));
}

/* ===== Overlay refs & centralized scroll lock ===== */

const siteMenu = qs<HTMLElement>("[data-menu]");
const menuToggle = qs<HTMLButtonElement>("[data-menu-toggle]");
const bagDrawer = qs<HTMLElement>("[data-bag]");
const bagBackdrop = qs<HTMLElement>("[data-bag-backdrop]");
const itemDetail = qs<HTMLElement>("[data-item-detail]");

let lastMenuFocus: HTMLElement | null = null;
let lastBagFocus: HTMLElement | null = null;
let lastDetailFocus: HTMLElement | null = null;

const syncBodyLock = () => {
  const isLocked =
    (siteMenu ? !siteMenu.hidden : false) ||
    (bagDrawer ? !bagDrawer.hidden : false) ||
    (itemDetail ? !itemDetail.hidden : false);
  document.body.classList.toggle("locked", isLocked);
};

/* ===== Fullscreen navigation menu ===== */

function setMenuOpen(open: boolean) {
  if (!siteMenu || !menuToggle) return;
  const wasOpen = !siteMenu.hidden;
  if (open === wasOpen) return;

  if (open) {
    lastMenuFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  siteMenu.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  syncBodyLock();

  if (open) {
    qs<HTMLElement>("[data-menu-link]", siteMenu)?.focus();
  } else {
    lastMenuFocus?.focus();
    lastMenuFocus = null;
  }
}

menuToggle?.addEventListener("click", () => {
  setMenuOpen(siteMenu ? siteMenu.hidden : false);
});

qsa("[data-menu-link]").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

/* ===== Bag drawer & sessionStorage persistence ===== */

const bag = loadBag();
const subtotal = () => bag.reduce((sum, line) => sum + unitPrice(line.product.price, line.options) * line.quantity, 0);
const checkoutButton = qs<HTMLButtonElement>("[data-checkout]");
const mobileCheckout = qs<HTMLButtonElement>("[data-mobile-checkout]");
const bagMenuLink = qs<HTMLAnchorElement>("[data-bag-menu]");
const checkout = qs<HTMLFormElement>(".checkout-form")!;
const template = qs<HTMLTemplateElement>("[data-order-row]")!;

function renderLines(list: HTMLElement, editable: boolean) {
  list.replaceChildren();
  for (const line of bag) {
    const row = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const { product, options, quantity } = line;
    const price = unitPrice(product.price, options);
    qs<HTMLImageElement>("img", row)!.src = product.image;
    qs("strong", row)!.textContent = product.name;
    qs("span", row)!.textContent = describe(line) + " · " + formatRupiah(price);
    const output = qs("output", row)!;
    output.textContent = quantity + "×";
    if (editable) {
      const minus = qs<HTMLButtonElement>("[data-minus]", row)!;
      const plus = qs<HTMLButtonElement>("[data-plus]", row)!;
      minus.setAttribute("aria-label", "Kurangi satu " + product.name);
      plus.setAttribute("aria-label", "Tambah satu " + product.name);
      plus.disabled = quantity >= MAX_QTY;
      const change = (delta: number) => {
        line.quantity += delta;
        if (!line.quantity) bag.splice(bag.indexOf(line), 1);
        renderBag();
        const next = list.children[bag.indexOf(line)];
        const control = delta > 0 && line.quantity < MAX_QTY ? "[data-plus]" : "[data-minus]";
        (next?.querySelector<HTMLButtonElement>(control) ?? qs("[data-bag-close]"))?.focus();
      };
      minus.onclick = () => change(-1);
      plus.onclick = () => change(1);
    } else {
      const amount = document.createElement("strong");
      amount.textContent = quantity + "× · " + formatRupiah(quantity * price);
      qs(".qty", row)!.replaceWith(amount);
    }
    list.append(row);
  }
}

function renderBag() {
  const count = bag.reduce((sum, line) => sum + line.quantity, 0);
  for (const el of qsa("[data-bag-count]")) el.textContent = String(count);
  for (const el of qsa("[data-bag-total]")) el.textContent = formatRupiah(subtotal());
  qs("[data-bag-status]")!.hidden = count > 0;
  if (bagMenuLink) bagMenuLink.hidden = count > 0;
  if (checkoutButton) checkoutButton.disabled = !count;
  if (mobileCheckout) mobileCheckout.hidden = !count;
  renderLines(qs("[data-bag-list]")!, true);
  saveBag(bag);
}

let toastTimer: number;
function addToBag(id: ProductId, quantity = 1, options = normalize(id)) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const existing = bag.find((line) => line.product.id === id && JSON.stringify(line.options) === JSON.stringify(options));
  const added = Math.min(quantity, MAX_QTY - (existing?.quantity ?? 0));
  if (existing) existing.quantity += added;
  else bag.push({ product, quantity: added, options });
  renderBag();
  const toast = qs("[data-toast]")!;
  toast.textContent = added ? added + "× " + product.name + " masuk keranjang" : "Maksimal 12 per racikan";
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2400);
  if (!prefersReducedMotion) {
    qs("[data-bag-open]")?.animate({ transform: ["scale(1)", "scale(1.09)", "scale(1)"] }, 320);
  }
}

const duoButton = qs("[data-duo]");
duoButton?.addEventListener("click", () => addToBag(duo.id));
if (duoButton && mobileCheckout && "IntersectionObserver" in window) {
  // Keep the floating checkout clear of the offer on short screens.
  new IntersectionObserver(([entry]) => {
    mobileCheckout.style.visibility = entry.isIntersecting ? "hidden" : "";
  }).observe(duoButton);
}

function setBagView(viewName: "bag" | "checkout" | "done") {
  qsa("[data-bag-view]").forEach((view) => {
    view.hidden = view.getAttribute("data-bag-view") !== viewName;
  });
  bagDrawer?.scrollTo(0, 0);
}

function setBagOpen(open: boolean) {
  if (!bagDrawer || !bagBackdrop) return;
  const wasOpen = !bagDrawer.hidden;
  if (open === wasOpen) return;

  if (open) {
    lastBagFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  bagDrawer.hidden = !open;
  bagBackdrop.hidden = !open;
  syncBodyLock();

  if (open) {
    setBagView("bag");
    qs("[data-toast]")!.hidden = true;
    qs<HTMLElement>("[data-bag-close]", bagDrawer)?.focus();
  } else {
    lastBagFocus?.focus();
    lastBagFocus = null;
  }
}

qsa("[data-bag-open]").forEach((btn) => btn.addEventListener("click", () => setBagOpen(true)));
qs("[data-bag-close]")?.addEventListener("click", () => setBagOpen(false));
qs("[data-bag-logo]")?.addEventListener("click", () => setBagOpen(false));
bagMenuLink?.addEventListener("click", () => setBagOpen(false));
bagBackdrop?.addEventListener("click", () => setBagOpen(false));
qs("[data-bag-done]")?.addEventListener("click", () => setBagOpen(false));

const service = qs<HTMLSelectElement>('[name="service"]', checkout)!;
const table = qs<HTMLInputElement>('[name="table"]', checkout)!;
function updateService() {
  table.disabled = service.value !== "Dine In";
  table.parentElement!.hidden = table.disabled;
}
service.addEventListener("change", updateService);

const promo = qs<HTMLInputElement>('[name="promo"]', checkout)!;
function updateCheckout() {
  const code = promo.value.trim().toUpperCase();
  const valid = code === "LOKALA10";
  const total = subtotal();
  const discount = valid ? Math.round(total * 0.1) : 0;
  qs("[data-promo-status]")!.textContent = !code ? "Pakai LOKALA10 untuk diskon 10%." :
    valid ? "Diskon 10% aktif." : "Kode tidak valid. Harga normal berlaku.";
  qs("[data-discount]")!.textContent = valid ? "Diskon −" + formatRupiah(discount) : "";
  qs("[data-checkout-total]")!.textContent = formatRupiah(total - discount);
  return total - discount;
}
promo.addEventListener("input", updateCheckout);

function startCheckout() {
  if (!bag.length) return;
  setBagOpen(true);
  updateService();
  updateCheckout();
  renderLines(qs("[data-checkout-items]")!, false);
  setBagView("checkout");
  qs("[data-checkout-back]")?.focus();
}
checkoutButton?.addEventListener("click", startCheckout);
mobileCheckout?.addEventListener("click", startCheckout);
qs("[data-checkout-back]")?.addEventListener("click", () => {
  setBagView("bag");
  qs("[data-bag-close]")?.focus();
});

let ticket = 0;
checkout.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bag.length || checkout.hidden) return;
  const data = new FormData(checkout);
  const orderType = table.disabled ? service.value : "Dine In · Meja " + table.value;
  qs("[data-ticket]")!.textContent = "L-" + String(++ticket).padStart(3, "0");
  qs("[data-receipt]")!.textContent = [data.get("customer"), orderType, data.get("payment"), formatRupiah(updateCheckout())].join(" · ");
  setBagView("done");
  checkout.reset();
  qs("[data-bag-done]")?.focus();
});

/* ===== Signature Shop ===== */

const drinkShop = qs<HTMLElement>("[data-drink-shop]");
let activeDrink: Drink = drinks[0];
let drinkQty = 1;
let scrollLockUntil = 0;

function renderDrinkQty() {
  const qtyEl = qs("[data-qty]");
  if (qtyEl) qtyEl.textContent = String(drinkQty);

  const addQtyEl = qs("[data-add-qty]");
  if (addQtyEl) addQtyEl.textContent = String(drinkQty);

  const addTotalEl = qs("[data-add-total]");
  if (addTotalEl) addTotalEl.textContent = formatRupiah(drinkQty * activeDrink.price);
}

function selectDrink(drink: Drink) {
  if (!drinkShop || drink.id === activeDrink.id) return;
  activeDrink = drink;

  drinkShop.style.setProperty("--drink", drink.surfaceColor);

  qsa("[data-scene]", drinkShop).forEach((scene) => {
    scene.classList.toggle("active", scene.getAttribute("data-scene") === drink.id);
  });

  qsa<HTMLButtonElement>("[data-drink-tab]", drinkShop).forEach((tab) => {
    const isActive = tab.getAttribute("data-drink-tab") === drink.id;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  const setText = (selector: string, value: string) => {
    const target = qs(selector, drinkShop);
    if (target) target.textContent = value;
  };

  setText("[data-drink-kicker]", drink.kicker);
  setText("[data-drink-name]", drink.name);
  setText("[data-drink-line]", drink.line);
  setText("[data-drink-taste]", drink.taste.join(" · "));
  setText("[data-intensity-score]", `${drink.intensity}/5`);
  setText("[data-drink-notes]", `${drink.notes} · menemani harimu`);

  const intensityEl = qs("[data-intensity]", drinkShop);
  if (intensityEl) {
    intensityEl.setAttribute("aria-label", `Intensitas ${drink.intensity} dari 5`);
    qsa("svg", intensityEl).forEach((bean, idx) => {
      bean.classList.toggle("on", idx < drink.intensity);
    });
  }

  const pairingsEl = qs("[data-pairings]", drinkShop);
  if (pairingsEl) {
    pairingsEl.innerHTML = drink.pairings.map((item) => `<li>${item}</li>`).join("");
  }

  renderDrinkQty();
}

qs("[data-qty-plus]")?.addEventListener("click", () => {
  drinkQty = Math.min(MAX_QTY, drinkQty + 1);
  renderDrinkQty();
});

qs("[data-qty-minus]")?.addEventListener("click", () => {
  drinkQty = Math.max(1, drinkQty - 1);
  renderDrinkQty();
});

const drinkTabs = qsa<HTMLButtonElement>("[data-drink-tab]");
drinkTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    const next = drinkById.get(tab.getAttribute("data-drink-tab") as DrinkId);
    if (!next) return;
    scrollLockUntil = Date.now() + 2500;
    selectDrink(next);
  });

  tab.addEventListener("keydown", (event) => {
    let targetIndex = -1;
    if (event.key === "ArrowRight") targetIndex = (index + 1) % drinkTabs.length;
    else if (event.key === "ArrowLeft") targetIndex = (index - 1 + drinkTabs.length) % drinkTabs.length;
    else if (event.key === "Home") targetIndex = 0;
    else if (event.key === "End") targetIndex = drinkTabs.length - 1;

    if (targetIndex < 0) return;
    event.preventDefault();
    const targetTab = drinkTabs[targetIndex];
    const next = drinkById.get(targetTab.getAttribute("data-drink-tab") as DrinkId);
    if (next) {
      scrollLockUntil = Date.now() + 2500;
      selectDrink(next);
    }
    targetTab.focus();
  });
});

qs("[data-add]")?.addEventListener("click", () => {
  addToBag(activeDrink.id, drinkQty);
});

if (drinkShop) {
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking || Date.now() < scrollLockUntil) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const rect = drinkShop.getBoundingClientRect();
        const scrollable = drinkShop.offsetHeight - window.innerHeight;
        if (scrollable <= 0 || rect.top > 0 || rect.bottom < window.innerHeight) return;
        const progress = Math.min(0.999, Math.max(0, -rect.top / scrollable));
        const index = Math.floor(progress * drinks.length);
        const target = drinks[index];
        if (target) selectDrink(target);
      });
    },
    { passive: true },
  );
}

/* ===== Teman lokala Club & item detail modal ===== */

let activeClubIndex = 0;
const previewCard = qs<HTMLElement>(".preview-card");

function setPreviewItem(index: number) {
  const item = clubItems[index];
  if (!item) return;
  activeClubIndex = index;

  const itemDrink = drinkById.get(item.drinkId) ?? drinks[0];
  if (previewCard) previewCard.style.background = itemDrink.surfaceColor;

  const previewImage = qs<HTMLImageElement>("[data-preview-image]");
  if (previewImage) previewImage.src = item.image;

  const previewPrice = qs("[data-preview-price]");
  if (previewPrice) previewPrice.textContent = formatRupiah(item.price);

  const previewTitle = qs("[data-preview-title]");
  if (previewTitle) previewTitle.textContent = item.title;

  const previewCaption = qs("[data-preview-caption]");
  if (previewCaption) previewCaption.textContent = item.caption;

  qsa("[data-item-open]").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.getAttribute("data-item-open")) === index);
  });
}

const optionsForm = qs<HTMLFormElement>("[data-options]");
const customize = qs<HTMLButtonElement>("[data-customize]");
let customProduct: ProductId = clubItems[0].id;
let customQuantity = 1;
let visibleItems: number[] = clubItems.map((_, index) => index);

function readOptions() {
  const data = new FormData(optionsForm!);
  return normalize(customProduct, {
    temperature: String(data.get("temperature")),
    sugar: String(data.get("sugar")),
    ice: String(data.get("ice")),
    shot: data.has("shot"),
    foam: data.has("foam"),
    note: String(data.get("note") ?? ""),
  });
}

function refreshOptions() {
  const options = readOptions();
  const product = products.find(({ id }) => id === customProduct)!;
  const ice = qs<HTMLSelectElement>('[name="ice"]')!;
  ice.disabled = options.temperature === "Hot";
  ice.parentElement!.hidden = ice.disabled;
  qs("[data-custom-price]")!.textContent = formatRupiah(customQuantity * unitPrice(product.price, options));
}
optionsForm?.addEventListener("change", refreshOptions);
optionsForm?.addEventListener("submit", (event) => event.preventDefault());

function prepareOptions(id: ProductId, quantity: number, signature: boolean) {
  customProduct = id;
  customQuantity = quantity;
  optionsForm!.reset();
  qs("[data-drink-options]")!.hidden = id === "bread-series";
  qs("[data-extras]")!.hidden = id === "bread-series";
  qs("[data-pairing]")!.hidden = signature;
  qs(".detail-grid")!.hidden = signature;
  qs(".detail-foot nav")!.hidden = signature || visibleItems.length === 1;
  qs("[data-detail-add] span")!.textContent = "Tambah " + quantity + " ke keranjang";
  refreshOptions();
}

customize?.addEventListener("click", () => {
  if (!itemDetail) return;
  lastDetailFocus = customize;
  const drink = activeDrink;
  prepareOptions(drink.id, drinkQty, true);
  qs<HTMLImageElement>("[data-detail-image]")!.src = drink.image;
  qs("[data-detail-title]")!.textContent = drink.name;
  qs("[data-detail-tagline]")!.textContent = drink.line;
  qs("[data-detail-meta]")!.textContent = formatRupiah(drink.price) + " · " + drink.size;
  itemDetail.hidden = false;
  syncBodyLock();
  qs("[data-detail-close]")?.focus();
});

function openClubDetail(index: number, trigger?: HTMLElement | null) {
  if (!itemDetail) return;
  const item = clubItems[index];
  if (!item) return;

  if (itemDetail.hidden) {
    lastDetailFocus =
      trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  }

  prepareOptions(item.id, 1, false);
  setPreviewItem(index);
  const itemDrink = drinkById.get(item.drinkId) ?? drinks[0];

  const setText = (selector: string, value: string) => {
    const target = qs(selector, itemDetail);
    if (target) target.textContent = value;
  };

  const detailImage = qs<HTMLImageElement>("[data-detail-image]", itemDetail);
  if (detailImage) detailImage.src = item.image;
  setText("[data-detail-title]", item.title);
  setText("[data-detail-tagline]", item.tagline);
  setText("[data-detail-meta]", `${formatRupiah(item.price)} · ${item.size}`);
  setText("[data-detail-get]", itemDrink.name);
  setText("[data-detail-count]", `${visibleItems.indexOf(index) + 1} / ${visibleItems.length}`);

  const ingredientsEl = qs("[data-detail-ingredients]", itemDetail);
  if (ingredientsEl) {
    ingredientsEl.innerHTML = item.ingredients
      .map((ingredient) => `<li>${ingredient}</li>`)
      .join("");
  }

  const stepsEl = qs("[data-detail-steps]", itemDetail);
  if (stepsEl) {
    stepsEl.innerHTML = item.steps
      .map((step) => `<li><strong>${step.title}</strong>${step.body}</li>`)
      .join("");
  }

  const wasHidden = itemDetail.hidden;
  itemDetail.hidden = false;
  qs(".item-detail-card", itemDetail)?.scrollTo(0, 0);
  syncBodyLock();

  if (wasHidden) {
    qs<HTMLElement>("[data-detail-close]", itemDetail)?.focus();
  }
}

function closeClubDetail() {
  if (!itemDetail || itemDetail.hidden) return;
  itemDetail.hidden = true;
  syncBodyLock();
  const selectedButton = qs<HTMLButtonElement>('.item-list li:not([hidden]) button.active');
  const focusTarget = lastDetailFocus === customize || lastDetailFocus === previewOpenBtn ? lastDetailFocus : selectedButton ?? lastDetailFocus;
  focusTarget?.focus();
  lastDetailFocus = null;
}

qsa("[data-item-item]").forEach((row) => {
  const index = Number(row.dataset.index);
  const item = clubItems[index];
  const openButton = qs("[data-item-open]", row);
  row.addEventListener("mouseenter", () => setPreviewItem(index));
  row.addEventListener("focusin", () => setPreviewItem(index));
  openButton?.addEventListener("click", () => openClubDetail(index, openButton));
  qs("[data-item-add]", row)?.addEventListener("click", () => addToBag(item.id));
});

const previewOpenBtn = qs<HTMLButtonElement>("[data-preview-open]");
previewOpenBtn?.addEventListener("click", () => openClubDetail(activeClubIndex, previewOpenBtn));

qsa<HTMLButtonElement>("[data-filter]").forEach((filterBtn) => {
  filterBtn.addEventListener("click", () => {
    const filterValue = filterBtn.getAttribute("data-filter") ?? "Semua";

    qsa<HTMLButtonElement>("[data-filter]").forEach((btn) => {
      const isSelected = btn === filterBtn;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    visibleItems = [];
    qsa<HTMLLIElement>("[data-item-item]").forEach((row) => {
      const matches = filterValue === "Semua" || row.getAttribute("data-category") === filterValue;
      row.hidden = !matches;
      if (matches) visibleItems.push(Number(row.dataset.index));
    });

    if (visibleItems.length) setPreviewItem(visibleItems[0]);
  });
});

qs("[data-detail-close]")?.addEventListener("click", closeClubDetail);
qs("[data-detail-add]")?.addEventListener("click", () => {
  const options = readOptions();
  closeClubDetail();
  addToBag(customProduct, customQuantity, options);
});
itemDetail?.addEventListener("click", (event) => {
  if (event.target === itemDetail) closeClubDetail();
});
qs("[data-detail-prev]")?.addEventListener("click", () => {
  openClubDetail(visibleItems[(visibleItems.indexOf(activeClubIndex) - 1 + visibleItems.length) % visibleItems.length]);
});
qs("[data-detail-next]")?.addEventListener("click", () => {
  openClubDetail(visibleItems[(visibleItems.indexOf(activeClubIndex) + 1) % visibleItems.length]);
});
qs("[data-detail-get]")?.addEventListener("click", () => {
  const item = clubItems[activeClubIndex];
  const targetDrink = (item ? drinkById.get(item.drinkId) : undefined) ?? drinks[0];
  closeClubDetail();
  scrollLockUntil = Date.now() + 2500;
  selectDrink(targetDrink);
  drinkShop?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
});

/* ===== Newsletter form (dummy) ===== */

const newsletterForm = qs<HTMLFormElement>("[data-newsletter]");
newsletterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!newsletterForm.checkValidity()) {
    newsletterForm.reportValidity();
    return;
  }

  const label = qs("[data-newsletter-label]", newsletterForm);
  if (label) label.textContent = "KAMU IKUTAN.";

  const note = qs("[data-newsletter-note]");
  if (note) note.textContent = "Demo dummy — email tidak dikirim atau disimpan.";

  newsletterForm.reset();
});

/* ===== Global keyboard Escape handler ===== */

window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (itemDetail && !itemDetail.hidden) {
    closeClubDetail();
    return;
  }
  if (bagDrawer && !bagDrawer.hidden) {
    setBagOpen(false);
    return;
  }
  if (siteMenu && !siteMenu.hidden) {
    setMenuOpen(false);
  }
});

/* ===== Initial hydration ===== */

renderBag();
renderDrinkQty();
